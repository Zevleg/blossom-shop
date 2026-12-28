package com.blossom.shop.seed;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties("app.seed")
public record SeedProperties(boolean enabled, String adminEmail, String adminPassword) {
}
