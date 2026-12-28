package com.blossom.shop.support;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.blossom.shop.user.Role;
import com.blossom.shop.user.UserService;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import tools.jackson.databind.json.JsonMapper;

@IntegrationTest
public abstract class AbstractApiTest {

    public static final String PASSWORD = "Passw0rd123";

    @Autowired
    protected MockMvc mvc;

    @Autowired
    protected JsonMapper json;

    @Autowired
    private UserService userService;

    protected String registerUser(String email) throws Exception {
        String body = mvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(
                                Map.of("name", "Test User", "email", email, "password", PASSWORD))))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.token");
    }

    protected String adminToken() throws Exception {
        userService.create("Admin", "admin@test.com", PASSWORD, Role.ADMIN);
        String body = mvc.perform(post("/api/v1/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(Map.of("email", "admin@test.com", "password", PASSWORD))))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.token");
    }

    protected long createProduct(String adminToken, Map<String, Object> product) throws Exception {
        String body = mvc.perform(authorized(post("/api/v1/products"), adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(product)))
                .andExpect(status().isCreated())
                .andReturn().getResponse().getContentAsString();
        return ((Number) JsonPath.read(body, "$.id")).longValue();
    }

    protected static MockHttpServletRequestBuilder authorized(MockHttpServletRequestBuilder request, String token) {
        return request.header(HttpHeaders.AUTHORIZATION, "Bearer " + token);
    }

    protected static Map<String, Object> physicalProduct(String name, String category, String price, int stock) {
        Map<String, Object> product = new LinkedHashMap<>();
        product.put("type", "PHYSICAL");
        product.put("name", name);
        product.put("category", category);
        product.put("price", price);
        product.put("stock", stock);
        return product;
    }

    protected static Map<String, Object> digitalProduct(String name, String category, String price) {
        Map<String, Object> product = new LinkedHashMap<>();
        product.put("type", "DIGITAL");
        product.put("name", name);
        product.put("category", category);
        product.put("price", price);
        product.put("downloadUrl", "https://example.com/" + name.replace(' ', '-'));
        return product;
    }

    protected static Map<String, Object> orderOf(Object... productIdAndQuantity) {
        List<Map<String, Object>> items = new java.util.ArrayList<>();
        for (int i = 0; i < productIdAndQuantity.length; i += 2) {
            items.add(Map.of("productId", productIdAndQuantity[i], "quantity", productIdAndQuantity[i + 1]));
        }
        return Map.of("items", items);
    }
}
