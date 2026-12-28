package com.blossom.shop.product.dto;

import com.blossom.shop.product.DigitalProduct;
import com.blossom.shop.product.PhysicalProduct;
import com.blossom.shop.product.Product;
import com.blossom.shop.product.ProductType;
import java.math.BigDecimal;
import java.time.Instant;

public record ProductResponse(
        Long id,
        ProductType type,
        String name,
        String description,
        String category,
        BigDecimal price,
        String imageUrl,
        Integer stock,
        BigDecimal weightKg,
        String downloadUrl,
        Instant createdAt) {

    public static ProductResponse from(Product product) {
        Integer stock = null;
        BigDecimal weightKg = null;
        String downloadUrl = null;
        if (product instanceof PhysicalProduct physical) {
            stock = physical.getStock();
            weightKg = physical.getWeightKg();
        } else if (product instanceof DigitalProduct digital) {
            downloadUrl = digital.getDownloadUrl();
        }
        return new ProductResponse(
                product.getId(),
                product.getType(),
                product.getName(),
                product.getDescription(),
                product.getCategory(),
                product.getPrice(),
                product.getImageUrl(),
                stock,
                weightKg,
                downloadUrl,
                product.getCreatedAt());
    }
}
