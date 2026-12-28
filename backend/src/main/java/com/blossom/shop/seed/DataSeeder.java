package com.blossom.shop.seed;

import com.blossom.shop.product.DigitalProduct;
import com.blossom.shop.product.PhysicalProduct;
import com.blossom.shop.product.Product;
import com.blossom.shop.product.ProductRepository;
import com.blossom.shop.user.Role;
import com.blossom.shop.user.UserService;
import java.math.BigDecimal;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Creates a demo admin and a small catalog on an empty database. Disable with app.seed.enabled=false. */
@Component
@EnableConfigurationProperties(SeedProperties.class)
@ConditionalOnProperty(prefix = "app.seed", name = "enabled", havingValue = "true")
public class DataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final SeedProperties properties;
    private final UserService userService;
    private final ProductRepository productRepository;

    public DataSeeder(SeedProperties properties, UserService userService, ProductRepository productRepository) {
        this.properties = properties;
        this.userService = userService;
        this.productRepository = productRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!userService.existsByEmail(properties.adminEmail())) {
            userService.create("Admin", properties.adminEmail(), properties.adminPassword(), Role.ADMIN);
            log.info("Seeded admin user {}", properties.adminEmail());
        }
        if (productRepository.count() == 0) {
            productRepository.saveAll(catalog());
            log.info("Seeded demo catalog");
        }
    }

    private static List<Product> catalog() {
        return List.of(
                physical("Wireless Headphones", "Over-ear Bluetooth headphones with 30h battery.", "Electronics", "89.90", 25, "0.320"),
                physical("Mechanical Keyboard", "Hot-swappable keyboard with tactile switches.", "Electronics", "119.00", 15, "0.950"),
                physical("Smartphone Stand", "Adjustable aluminium stand for phones and tablets.", "Electronics", "19.99", 60, "0.180"),
                physical("27\" 4K Monitor", "IPS panel, 60Hz, USB-C power delivery.", "Electronics", "349.00", 8, "5.400"),
                physical("Running Shoes", "Lightweight daily trainers.", "Sports", "74.50", 40, "0.600"),
                physical("Yoga Mat", "Non-slip 6mm mat.", "Sports", "24.90", 50, "1.100"),
                physical("Insulated Bottle", "750ml stainless steel bottle, keeps drinks cold 24h.", "Sports", "18.00", 100, "0.400"),
                physical("Ceramic Mug Set", "Set of four stoneware mugs.", "Home", "32.00", 30, "2.000"),
                physical("Desk Lamp", "LED lamp with adjustable colour temperature.", "Home", "39.90", 20, "0.900"),
                physical("Cotton Throw Blanket", "Soft woven blanket, 130x170cm.", "Home", "45.00", 12, "0.800"),
                digital("Clean Code Handbook (eBook)", "Practical guide to readable, maintainable code.", "Books", "14.99", "https://example.com/downloads/clean-code.pdf"),
                digital("React Patterns (eBook)", "Component and state management patterns for React.", "Books", "12.50", "https://example.com/downloads/react-patterns.pdf"),
                digital("Photo Editing Presets", "Pack of 50 lightroom presets.", "Software", "9.99", "https://example.com/downloads/presets.zip"),
                digital("Icon Pack Pro", "1,200 vector icons in SVG and PNG.", "Software", "29.00", "https://example.com/downloads/icons.zip"));
    }

    private static Product physical(String name, String description, String category, String price, int stock,
            String weightKg) {
        return new PhysicalProduct(name, description, category, new BigDecimal(price), image(name), stock,
                new BigDecimal(weightKg));
    }

    private static Product digital(String name, String description, String category, String price,
            String downloadUrl) {
        return new DigitalProduct(name, description, category, new BigDecimal(price), image(name), downloadUrl);
    }

    private static String image(String name) {
        String seed = name.toLowerCase().replaceAll("[^a-z0-9]+", "-");
        return "https://picsum.photos/seed/" + seed + "/640/480";
    }
}
