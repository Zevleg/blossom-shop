package com.blossom.shop.seed;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.blossom.shop.product.ProductRepository;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import tools.jackson.databind.json.JsonMapper;

@SpringBootTest(properties = "app.seed.enabled=true")
@AutoConfigureMockMvc
@ActiveProfiles("test")
class DataSeederTest {

    @Autowired
    private DataSeeder seeder;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private MockMvc mvc;

    @Autowired
    private JsonMapper json;

    @Test
    void seedsCatalogAndAdminOnStartupAndIsIdempotent() throws Exception {
        long products = productRepository.count();
        assertThat(products).isPositive();

        seeder.run(null);

        assertThat(productRepository.count()).isEqualTo(products);
        mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content(json.writeValueAsString(
                                Map.of("email", "admin@blossom.com", "password", "Admin12345"))))
                .andExpect(status().isOk());
    }
}
