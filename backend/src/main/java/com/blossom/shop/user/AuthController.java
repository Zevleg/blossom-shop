package com.blossom.shop.user;

import com.blossom.shop.security.JwtService;
import com.blossom.shop.user.dto.AuthResponse;
import com.blossom.shop.user.dto.LoginRequest;
import com.blossom.shop.user.dto.RegisterRequest;
import com.blossom.shop.user.dto.UserResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
@Tag(name = "Authentication")
public class AuthController {

    private final UserService userService;
    private final JwtService jwtService;

    public AuthController(UserService userService, JwtService jwtService) {
        this.userService = userService;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Register a new user and return a JWT")
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return authResponse(userService.register(request));
    }

    @PostMapping("/login")
    @Operation(summary = "Validate credentials and return a JWT")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authResponse(userService.authenticate(request));
    }

    private AuthResponse authResponse(User user) {
        JwtService.IssuedToken token = jwtService.issue(user);
        return AuthResponse.bearer(token.value(), token.expiresAt(), UserResponse.from(user));
    }
}
