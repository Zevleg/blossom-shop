package com.blossom.shop.product.dto;

import com.blossom.shop.product.ProductType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record ProductRequest(
        @NotNull ProductType type,
        @NotBlank @Size(max = 150) String name,
        @Size(max = 2000) String description,
        @NotBlank @Size(max = 80) String category,
        @NotNull @DecimalMin("0.01") @Digits(integer = 10, fraction = 2) BigDecimal price,
        @Size(max = 500) String imageUrl,
        @Schema(description = "Required for PHYSICAL products") @PositiveOrZero Integer stock,
        @Schema(description = "Optional, PHYSICAL products only")
        @DecimalMin(value = "0.0", inclusive = false) @Digits(integer = 5, fraction = 3) BigDecimal weightKg,
        @Schema(description = "Required for DIGITAL products") @Size(max = 500) String downloadUrl) {
}
