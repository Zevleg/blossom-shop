package com.blossom.shop.product;

import com.blossom.shop.common.exception.InsufficientStockException;
import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import java.math.BigDecimal;

@Entity
@DiscriminatorValue("PHYSICAL")
public class PhysicalProduct extends Product {

    private Integer stock;

    @Column(precision = 8, scale = 3)
    private BigDecimal weightKg;

    protected PhysicalProduct() {
    }

    public PhysicalProduct(String name, String description, String category, BigDecimal price, String imageUrl,
            int stock, BigDecimal weightKg) {
        super(name, description, category, price, imageUrl);
        updateInventory(stock, weightKg);
    }

    public void updateInventory(int stock, BigDecimal weightKg) {
        this.stock = stock;
        this.weightKg = weightKg;
    }

    @Override
    public ProductType getType() {
        return ProductType.PHYSICAL;
    }

    @Override
    public void reserve(int quantity) {
        if (quantity > stock) {
            throw new InsufficientStockException(getName(), stock, quantity);
        }
        stock -= quantity;
    }

    public Integer getStock() {
        return stock;
    }

    public BigDecimal getWeightKg() {
        return weightKg;
    }
}
