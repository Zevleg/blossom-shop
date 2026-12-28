package com.blossom.shop.order;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.blossom.shop.common.exception.InsufficientStockException;
import com.blossom.shop.product.DigitalProduct;
import com.blossom.shop.product.PhysicalProduct;
import com.blossom.shop.product.ProductType;
import com.blossom.shop.user.Role;
import com.blossom.shop.user.User;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;

class OrderTest {

    private final User user = new User("Ana", "ana@example.com", "hash", Role.USER);

    @Test
    void addItemAccumulatesTotalFromPriceSnapshots() {
        PhysicalProduct shoes = new PhysicalProduct("Shoes", null, "Sports", new BigDecimal("49.99"), null, 10, null);
        DigitalProduct ebook = new DigitalProduct("Ebook", null, "Books", new BigDecimal("10.00"), null, "url");
        Order order = new Order(user);

        order.addItem(shoes, 2);
        order.addItem(ebook, 3);
        shoes.update("Shoes", null, "Sports", new BigDecimal("99.00"), null);

        assertThat(order.getTotal()).isEqualByComparingTo("129.98");
        assertThat(order.getItems().getFirst().getUnitPrice()).isEqualByComparingTo("49.99");
        assertThat(order.getStatus()).isEqualTo(OrderStatus.PLACED);
        assertThat(order.getUser()).isSameAs(user);
    }

    @Test
    void physicalProductsReserveStockAndDigitalOnesDoNot() {
        PhysicalProduct shoes = new PhysicalProduct("Shoes", null, "Sports", BigDecimal.TEN, null, 3, null);
        DigitalProduct ebook = new DigitalProduct("Ebook", null, "Books", BigDecimal.TEN, null, "url");

        shoes.reserve(3);
        ebook.reserve(1_000);

        assertThat(shoes.getStock()).isZero();
        assertThat(shoes.getType()).isEqualTo(ProductType.PHYSICAL);
        assertThat(ebook.getType()).isEqualTo(ProductType.DIGITAL);
    }

    @Test
    void reservingMoreThanAvailableFailsWithoutChangingStock() {
        PhysicalProduct shoes = new PhysicalProduct("Shoes", null, "Sports", BigDecimal.TEN, null, 2, null);

        assertThatThrownBy(() -> shoes.reserve(3)).isInstanceOf(InsufficientStockException.class);
        assertThat(shoes.getStock()).isEqualTo(2);
    }

    @Test
    void itemsCannotBeModifiedFromOutside() {
        assertThatThrownBy(() -> new Order(user).getItems().add(null))
                .isInstanceOf(UnsupportedOperationException.class);
    }
}
