package com.blossom.shop.order;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.blossom.shop.support.AbstractApiTest;
import com.jayway.jsonpath.JsonPath;
import java.util.Map;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

class OrderControllerTest extends AbstractApiTest {

    private String admin;
    private long shoes;
    private long ebook;

    @BeforeEach
    void seedCatalog() throws Exception {
        admin = adminToken();
        shoes = createProduct(admin, physicalProduct("Shoes", "Sports", "49.99", 5));
        ebook = createProduct(admin, digitalProduct("Ebook", "Books", "10.00"));
    }

    @Test
    void placeOrderComputesTotalAndSnapshotsPrices() throws Exception {
        String token = registerUser("buyer@example.com");

        mvc.perform(authorized(post("/api/v1/orders"), token).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(orderOf(shoes, 2, ebook, 1))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PLACED"))
                .andExpect(jsonPath("$.total").value(109.98))
                .andExpect(jsonPath("$.items", hasSize(2)))
                .andExpect(jsonPath("$.items[0].productName").value("Shoes"))
                .andExpect(jsonPath("$.items[0].unitPrice").value(49.99))
                .andExpect(jsonPath("$.items[0].subtotal").value(99.98));
    }

    @Test
    void placeOrderDecrementsStockOfPhysicalProductsOnly() throws Exception {
        mvc.perform(authorized(post("/api/v1/orders"), registerUser("buyer@example.com"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(orderOf(shoes, 3, ebook, 99))))
                .andExpect(status().isCreated());

        mvc.perform(get("/api/v1/products/{id}", shoes)).andExpect(jsonPath("$.stock").value(2));
        mvc.perform(get("/api/v1/products/{id}", ebook)).andExpect(jsonPath("$.stock").doesNotExist());
    }

    @Test
    void repeatedProductsAreMergedIntoOneLine() throws Exception {
        mvc.perform(authorized(post("/api/v1/orders"), registerUser("buyer@example.com"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(orderOf(shoes, 1, shoes, 2))))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.items", hasSize(1)))
                .andExpect(jsonPath("$.items[0].quantity").value(3));
    }

    @Test
    void insufficientStockIsRejected() throws Exception {
        mvc.perform(authorized(post("/api/v1/orders"), registerUser("buyer@example.com"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(orderOf(shoes, 6))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.detail").value("Insufficient stock for 'Shoes': requested 6, available 5"));
    }

    @Test
    void unknownProductIsRejected() throws Exception {
        mvc.perform(authorized(post("/api/v1/orders"), registerUser("buyer@example.com"))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(orderOf(shoes, 1, 777_777L, 1))))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.detail").value("Product 777777 not found"));
    }

    @Test
    void invalidPayloadsAreRejected() throws Exception {
        String token = registerUser("buyer@example.com");

        mvc.perform(authorized(post("/api/v1/orders"), token).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("items", java.util.List.of()))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors.items").exists());

        mvc.perform(authorized(post("/api/v1/orders"), token).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(orderOf(shoes, 0))))
                .andExpect(status().isBadRequest());
    }

    @Test
    void ordersRequireAuthentication() throws Exception {
        mvc.perform(post("/api/v1/orders").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(orderOf(shoes, 1))))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void historyContainsOnlyOwnOrdersNewestFirst() throws Exception {
        String alice = registerUser("alice@example.com");
        String bob = registerUser("bob@example.com");
        place(alice, orderOf(shoes, 1));
        place(alice, orderOf(ebook, 2));
        place(bob, orderOf(shoes, 1));

        mvc.perform(authorized(get("/api/v1/orders"), alice))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalElements").value(2))
                .andExpect(jsonPath("$.content[0].total").value(20.00))
                .andExpect(jsonPath("$.content[1].total").value(49.99));

        mvc.perform(authorized(get("/api/v1/orders"), bob))
                .andExpect(jsonPath("$.content", hasSize(1)));
    }

    @Test
    void historyIsEmptyForNewUser() throws Exception {
        mvc.perform(authorized(get("/api/v1/orders"), registerUser("new@example.com")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(0)));
    }

    @Test
    void getReturnsOwnOrderAndHidesOthers() throws Exception {
        String alice = registerUser("alice@example.com");
        String bob = registerUser("bob@example.com");
        long orderId = place(alice, orderOf(shoes, 1));

        mvc.perform(authorized(get("/api/v1/orders/{id}", orderId), alice))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(orderId));

        mvc.perform(authorized(get("/api/v1/orders/{id}", orderId), bob))
                .andExpect(status().isNotFound());
    }

    private long place(String token, Map<String, Object> order) throws Exception {
        String body = mvc.perform(authorized(post("/api/v1/orders"), token).contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(order)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return ((Number) JsonPath.read(body, "$.id")).longValue();
    }
}
