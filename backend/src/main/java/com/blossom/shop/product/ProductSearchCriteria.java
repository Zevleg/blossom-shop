package com.blossom.shop.product;

import java.math.BigDecimal;

public record ProductSearchCriteria(String name, String category, BigDecimal minPrice, BigDecimal maxPrice) {
}
