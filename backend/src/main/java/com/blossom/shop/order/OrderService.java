package com.blossom.shop.order;

import com.blossom.shop.common.PageResponse;
import com.blossom.shop.common.exception.ResourceNotFoundException;
import com.blossom.shop.order.dto.OrderItemRequest;
import com.blossom.shop.order.dto.OrderRequest;
import com.blossom.shop.order.dto.OrderResponse;
import com.blossom.shop.product.Product;
import com.blossom.shop.product.ProductRepository;
import com.blossom.shop.user.UserRepository;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public OrderService(OrderRepository orderRepository, ProductRepository productRepository,
            UserRepository userRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public OrderResponse place(Long userId, OrderRequest request) {
        Map<Long, Integer> quantities = mergeQuantities(request);
        Map<Long, Product> products = productRepository.findAllById(quantities.keySet()).stream()
                .collect(Collectors.toMap(Product::getId, Function.identity()));
        quantities.keySet().stream()
                .filter(id -> !products.containsKey(id))
                .findFirst()
                .ifPresent(id -> {
                    throw new ResourceNotFoundException("Product %d not found".formatted(id));
                });

        Order order = new Order(userRepository.getReferenceById(userId));
        quantities.forEach((productId, quantity) -> order.addItem(products.get(productId), quantity));
        return OrderResponse.from(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public PageResponse<OrderResponse> history(Long userId, Pageable pageable) {
        return PageResponse.from(orderRepository.findByUserId(userId, pageable), OrderResponse::from);
    }

    @Transactional(readOnly = true)
    public OrderResponse get(Long userId, Long orderId) {
        return orderRepository.findByIdAndUserId(orderId, userId)
                .map(OrderResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Order %d not found".formatted(orderId)));
    }

    private static Map<Long, Integer> mergeQuantities(OrderRequest request) {
        Map<Long, Integer> quantities = new LinkedHashMap<>();
        for (OrderItemRequest item : request.items()) {
            quantities.merge(item.productId(), item.quantity(), Integer::sum);
        }
        return quantities;
    }
}
