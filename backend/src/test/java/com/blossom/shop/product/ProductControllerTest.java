package com.blossom.shop.product;

import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.containsInAnyOrder;
import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.blossom.shop.support.AbstractApiTest;
import jakarta.persistence.EntityManager;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;

class ProductControllerTest extends AbstractApiTest {

    @Autowired
    private EntityManager entityManager;

    private String admin;

    @BeforeEach
    void seedCatalog() throws Exception {
        admin = adminToken();
        createProduct(admin, physicalProduct("Red Sneakers", "Sports", "80.00", 10));
        createProduct(admin, physicalProduct("Blue Sneakers", "Sports", "60.00", 10));
        createProduct(admin, physicalProduct("100% Cotton Shirt", "Clothing", "25.50", 5));
        createProduct(admin, digitalProduct("Java Handbook", "Books", "15.00"));
    }

    @Test
    void searchIsPublicAndReturnsAllProductsPaged() throws Exception {
        mvc.perform(get("/api/v1/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(4)))
                .andExpect(jsonPath("$.totalElements").value(4))
                .andExpect(jsonPath("$.page").value(0));
    }

    @Test
    void searchByNameIsCaseInsensitiveAndPartial() throws Exception {
        mvc.perform(get("/api/v1/products").param("name", "sNEAK"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content[*].name", containsInAnyOrder("Red Sneakers", "Blue Sneakers")));
    }

    @Test
    void searchTreatsLikeWildcardsAsLiteralText() throws Exception {
        mvc.perform(get("/api/v1/products").param("name", "100%"))
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.content[0].name").value("100% Cotton Shirt"));

        mvc.perform(get("/api/v1/products").param("name", "%"))
                .andExpect(jsonPath("$.content", hasSize(1)));
    }

    @Test
    void searchByCategory() throws Exception {
        mvc.perform(get("/api/v1/products").param("category", "books"))
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.content[0].type").value("DIGITAL"));
    }

    @Test
    void searchByPriceRangeIsInclusive() throws Exception {
        mvc.perform(get("/api/v1/products").param("minPrice", "25.50").param("maxPrice", "60"))
                .andExpect(jsonPath("$.content[*].name", containsInAnyOrder("Blue Sneakers", "100% Cotton Shirt")));
    }

    @Test
    void searchCombinesFiltersAndSorting() throws Exception {
        mvc.perform(get("/api/v1/products").param("category", "Sports").param("sort", "price,desc"))
                .andExpect(jsonPath("$.content[*].name", contains("Red Sneakers", "Blue Sneakers")));
    }

    @Test
    void searchPaginates() throws Exception {
        mvc.perform(get("/api/v1/products").param("size", "3").param("page", "1"))
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.totalPages").value(2));
    }

    @Test
    void searchRejectsInvertedPriceRange() throws Exception {
        mvc.perform(get("/api/v1/products").param("minPrice", "50").param("maxPrice", "10"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("minPrice must not be greater than maxPrice"));
    }

    @Test
    void searchRejectsUnknownSortProperty() throws Exception {
        mvc.perform(get("/api/v1/products").param("sort", "passwordHash,asc"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void categoriesAreDistinctAndSorted() throws Exception {
        mvc.perform(get("/api/v1/products/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", contains("Books", "Clothing", "Sports")));
    }

    @Test
    void getReturnsTypeSpecificFields() throws Exception {
        long id = createProduct(admin, physicalProduct("Lamp", "Home", "30.00", 3));

        mvc.perform(get("/api/v1/products/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.type").value("PHYSICAL"))
                .andExpect(jsonPath("$.stock").value(3))
                .andExpect(jsonPath("$.downloadUrl").doesNotExist());
    }

    @Test
    void getUnknownProductReturns404() throws Exception {
        mvc.perform(get("/api/v1/products/{id}", 999_999))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("Product 999999 not found"));
    }

    @Test
    void createDigitalProduct() throws Exception {
        mvc.perform(authorized(post("/api/v1/products"), admin).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(digitalProduct("Icon Pack", "Software", "9.99"))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.type").value("DIGITAL"))
                .andExpect(jsonPath("$.stock").doesNotExist())
                .andExpect(jsonPath("$.downloadUrl").value("https://example.com/Icon-Pack"));
    }

    @Test
    void createRequiresAdminRole() throws Exception {
        String body = json.writeValueAsString(physicalProduct("Nope", "X", "1.00", 1));

        mvc.perform(post("/api/v1/products").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isUnauthorized());

        mvc.perform(authorized(post("/api/v1/products"), registerUser("customer@example.com"))
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.title").value("Access denied"));
    }

    @Test
    void createValidatesCommonAndTypeSpecificFields() throws Exception {
        mvc.perform(authorized(post("/api/v1/products"), admin).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("type", "PHYSICAL", "name", "", "price", "0"))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.name").exists())
                .andExpect(jsonPath("$.errors.category").exists())
                .andExpect(jsonPath("$.errors.price").exists());

        Map<String, Object> noStock = physicalProduct("No Stock", "X", "5.00", 1);
        noStock.remove("stock");
        mvc.perform(authorized(post("/api/v1/products"), admin).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(noStock)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("stock is required for PHYSICAL products"));

        Map<String, Object> noUrl = digitalProduct("No Url", "X", "5.00");
        noUrl.remove("downloadUrl");
        mvc.perform(authorized(post("/api/v1/products"), admin).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(noUrl)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.detail").value("downloadUrl is required for DIGITAL products"));
    }

    @Test
    void createRejectsMalformedJson() throws Exception {
        mvc.perform(authorized(post("/api/v1/products"), admin).contentType(MediaType.APPLICATION_JSON)
                        .content("{not json"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void updateChangesPhysicalAndDigitalProducts() throws Exception {
        long physical = createProduct(admin, physicalProduct("Old Name", "Home", "10.00", 1));
        Map<String, Object> changed = physicalProduct("New Name", "Garden", "12.00", 7);
        changed.put("weightKg", "1.250");

        mvc.perform(authorized(put("/api/v1/products/{id}", physical), admin).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(changed)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("New Name"))
                .andExpect(jsonPath("$.stock").value(7))
                .andExpect(jsonPath("$.weightKg").value(1.25));

        long digital = createProduct(admin, digitalProduct("Old Ebook", "Books", "5.00"));
        Map<String, Object> changedDigital = digitalProduct("New Ebook", "Books", "6.00");
        changedDigital.put("downloadUrl", "https://example.com/new");

        mvc.perform(authorized(put("/api/v1/products/{id}", digital), admin).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(changedDigital)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.downloadUrl").value("https://example.com/new"));
    }

    @Test
    void updateCannotChangeProductType() throws Exception {
        long id = createProduct(admin, physicalProduct("Thing", "Home", "10.00", 1));

        mvc.perform(authorized(put("/api/v1/products/{id}", id), admin).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(digitalProduct("Thing", "Home", "10.00"))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void updateUnknownProductReturns404() throws Exception {
        mvc.perform(authorized(put("/api/v1/products/{id}", 424_242), admin).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(physicalProduct("X", "Y", "1.00", 1))))
                .andExpect(status().isNotFound());
    }

    @Test
    void deleteRemovesProduct() throws Exception {
        long id = createProduct(admin, physicalProduct("Temp", "Home", "10.00", 1));

        mvc.perform(authorized(delete("/api/v1/products/{id}", id), admin))
                .andExpect(status().isNoContent());
        mvc.perform(get("/api/v1/products/{id}", id))
                .andExpect(status().isNotFound());
    }

    @Test
    void deleteIsRejectedWhenProductWasOrdered() throws Exception {
        long id = createProduct(admin, physicalProduct("Sold", "Home", "10.00", 5));
        mvc.perform(authorized(post("/api/v1/orders"), registerUser("buyer@example.com"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(orderOf(id, 1))))
                .andExpect(status().isCreated());
        entityManager.flush();
        entityManager.clear();

        mvc.perform(authorized(delete("/api/v1/products/{id}", id), admin))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Product cannot be deleted because it is part of existing orders"));
    }
}
