package com.blossom.shop.common.exception;

public class InsufficientStockException extends ConflictException {

    public InsufficientStockException(String productName, int available, int requested) {
        super("Insufficient stock for '%s': requested %d, available %d".formatted(productName, requested, available));
    }
}
