package com.blossom.shop.product;

import com.blossom.shop.common.PageResponse;
import com.blossom.shop.common.exception.BadRequestException;
import com.blossom.shop.common.exception.ConflictException;
import com.blossom.shop.common.exception.ResourceNotFoundException;
import com.blossom.shop.product.dto.ProductRequest;
import com.blossom.shop.product.dto.ProductResponse;
import java.util.List;
import java.util.Set;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ProductService {

    private static final Set<String> SORTABLE_FIELDS = Set.of("name", "price", "category", "createdAt");

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<ProductResponse> search(ProductSearchCriteria criteria, Pageable pageable) {
        if (criteria.minPrice() != null && criteria.maxPrice() != null
                && criteria.minPrice().compareTo(criteria.maxPrice()) > 0) {
            throw new BadRequestException("minPrice must not be greater than maxPrice");
        }
        return PageResponse.from(
                productRepository.findAll(ProductSpecifications.matching(criteria), sanitize(pageable)),
                ProductResponse::from);
    }

    @Transactional(readOnly = true)
    public ProductResponse get(Long id) {
        return ProductResponse.from(find(id));
    }

    @Transactional(readOnly = true)
    public List<String> categories() {
        return productRepository.findDistinctCategories();
    }

    @Transactional
    public ProductResponse create(ProductRequest request) {
        return ProductResponse.from(productRepository.save(newProduct(request)));
    }

    @Transactional
    public ProductResponse update(Long id, ProductRequest request) {
        Product product = find(id);
        if (product.getType() != request.type()) {
            throw new BadRequestException("The type of an existing product cannot be changed");
        }
        product.update(request.name(), request.description(), request.category(), request.price(), request.imageUrl());
        switch (product) {
            case PhysicalProduct physical -> physical.updateInventory(requireStock(request), request.weightKg());
            case DigitalProduct digital -> digital.updateDownloadUrl(requireDownloadUrl(request));
            default -> throw new IllegalStateException("Unsupported product type " + product.getType());
        }
        return ProductResponse.from(product);
    }

    @Transactional
    public void delete(Long id) {
        productRepository.delete(find(id));
        try {
            productRepository.flush();
        } catch (DataIntegrityViolationException ex) {
            throw new ConflictException("Product cannot be deleted because it is part of existing orders");
        }
    }

    private Product find(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Product %d not found".formatted(id)));
    }

    private static Product newProduct(ProductRequest request) {
        return switch (request.type()) {
            case PHYSICAL -> new PhysicalProduct(request.name(), request.description(), request.category(),
                    request.price(), request.imageUrl(), requireStock(request), request.weightKg());
            case DIGITAL -> new DigitalProduct(request.name(), request.description(), request.category(),
                    request.price(), request.imageUrl(), requireDownloadUrl(request));
        };
    }

    private static int requireStock(ProductRequest request) {
        if (request.stock() == null) {
            throw new BadRequestException("stock is required for PHYSICAL products");
        }
        return request.stock();
    }

    private static String requireDownloadUrl(ProductRequest request) {
        if (request.downloadUrl() == null || request.downloadUrl().isBlank()) {
            throw new BadRequestException("downloadUrl is required for DIGITAL products");
        }
        return request.downloadUrl();
    }

    private static Pageable sanitize(Pageable pageable) {
        for (Sort.Order order : pageable.getSort()) {
            if (!SORTABLE_FIELDS.contains(order.getProperty())) {
                throw new BadRequestException("Cannot sort by '%s'. Allowed: %s"
                        .formatted(order.getProperty(), SORTABLE_FIELDS));
            }
        }
        return pageable.getSort().isSorted()
                ? pageable
                : PageRequest.of(pageable.getPageNumber(), pageable.getPageSize(), Sort.by("name"));
    }
}
