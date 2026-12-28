package com.blossom.shop.user;

import com.blossom.shop.common.exception.ConflictException;
import com.blossom.shop.common.exception.InvalidCredentialsException;
import com.blossom.shop.user.dto.LoginRequest;
import com.blossom.shop.user.dto.RegisterRequest;
import java.util.Locale;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public User register(RegisterRequest request) {
        return create(request.name(), request.email(), request.password(), Role.USER);
    }

    @Transactional
    public User create(String name, String email, String rawPassword, Role role) {
        String normalizedEmail = normalize(email);
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new ConflictException("Email is already registered");
        }
        return userRepository.save(new User(name.strip(), normalizedEmail, passwordEncoder.encode(rawPassword), role));
    }

    @Transactional(readOnly = true)
    public User authenticate(LoginRequest request) {
        return userRepository.findByEmail(normalize(request.email()))
                .filter(user -> passwordEncoder.matches(request.password(), user.getPasswordHash()))
                .orElseThrow(InvalidCredentialsException::new);
    }

    @Transactional(readOnly = true)
    public boolean existsByEmail(String email) {
        return userRepository.existsByEmail(normalize(email));
    }

    private static String normalize(String email) {
        return email.strip().toLowerCase(Locale.ROOT);
    }
}
