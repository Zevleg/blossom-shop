package com.blossom.shop.product;

import jakarta.persistence.Column;
import jakarta.persistence.DiscriminatorValue;
import jakarta.persistence.Entity;
import java.math.BigDecimal;

@Entity
@DiscriminatorValue("DIGITAL")
public class DigitalProduct extends Product {

    @Column(length = 500)
    private String downloadUrl;

    protected DigitalProduct() {
    }

    public DigitalProduct(String name, String description, String category, BigDecimal price, String imageUrl,
            String downloadUrl) {
        super(name, description, category, price, imageUrl);
        this.downloadUrl = downloadUrl;
    }

    public void updateDownloadUrl(String downloadUrl) {
        this.downloadUrl = downloadUrl;
    }

    @Override
    public ProductType getType() {
        return ProductType.DIGITAL;
    }

    /** Digital goods have no inventory. */
    @Override
    public void reserve(int quantity) {
    }

    public String getDownloadUrl() {
        return downloadUrl;
    }
}
