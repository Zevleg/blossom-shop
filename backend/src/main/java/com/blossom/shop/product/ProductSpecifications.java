package com.blossom.shop.product;

import java.math.BigDecimal;
import java.util.Locale;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

final class ProductSpecifications {

    private static final char ESCAPE = '\\';

    private ProductSpecifications() {
    }

    static Specification<Product> matching(ProductSearchCriteria criteria) {
        return Specification.<Product>unrestricted()
                .and(nameContains(criteria.name()))
                .and(inCategory(criteria.category()))
                .and(priceAtLeast(criteria.minPrice()))
                .and(priceAtMost(criteria.maxPrice()));
    }

    private static Specification<Product> nameContains(String name) {
        if (!StringUtils.hasText(name)) {
            return Specification.unrestricted();
        }
        String pattern = "%" + escapeLike(name.strip().toLowerCase(Locale.ROOT)) + "%";
        return (root, query, cb) -> cb.like(cb.lower(root.get("name")), pattern, ESCAPE);
    }

    private static Specification<Product> inCategory(String category) {
        if (!StringUtils.hasText(category)) {
            return Specification.unrestricted();
        }
        String normalized = category.strip().toLowerCase(Locale.ROOT);
        return (root, query, cb) -> cb.equal(cb.lower(root.get("category")), normalized);
    }

    private static Specification<Product> priceAtLeast(BigDecimal min) {
        if (min == null) {
            return Specification.unrestricted();
        }
        return (root, query, cb) -> cb.greaterThanOrEqualTo(root.get("price"), min);
    }

    private static Specification<Product> priceAtMost(BigDecimal max) {
        if (max == null) {
            return Specification.unrestricted();
        }
        return (root, query, cb) -> cb.lessThanOrEqualTo(root.get("price"), max);
    }

    private static String escapeLike(String value) {
        return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_");
    }
}
