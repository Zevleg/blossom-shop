package com.blossom.shop.user;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.blossom.shop.common.exception.ConflictException;
import com.blossom.shop.common.exception.InvalidCredentialsException;
import com.blossom.shop.user.dto.LoginRequest;
import com.blossom.shop.user.dto.RegisterRequest;
import java.util.Optional;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserService userService;

    @Test
    void registerNormalizesEmailHashesPasswordAndAssignsUserRole() {
        when(userRepository.existsByEmail("ana@example.com")).thenReturn(false);
        when(passwordEncoder.encode("Passw0rd123")).thenReturn("hashed");
        when(userRepository.save(any(User.class))).thenAnswer(call -> call.getArgument(0));

        userService.register(new RegisterRequest("  Ana ", " ANA@Example.com ", "Passw0rd123"));

        ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(saved.capture());
        assertThat(saved.getValue().getName()).isEqualTo("Ana");
        assertThat(saved.getValue().getEmail()).isEqualTo("ana@example.com");
        assertThat(saved.getValue().getPasswordHash()).isEqualTo("hashed");
        assertThat(saved.getValue().getRole()).isEqualTo(Role.USER);
    }

    @Test
    void registerFailsWhenEmailExists() {
        when(userRepository.existsByEmail("ana@example.com")).thenReturn(true);

        assertThatThrownBy(() -> userService.register(new RegisterRequest("Ana", "ana@example.com", "Passw0rd123")))
                .isInstanceOf(ConflictException.class);
        verify(userRepository, never()).save(any());
    }

    @Test
    void authenticateReturnsUserWhenPasswordMatches() {
        User user = new User("Ana", "ana@example.com", "hashed", Role.USER);
        when(userRepository.findByEmail("ana@example.com")).thenReturn(Optional.of(user));
        when(passwordEncoder.matches("Passw0rd123", "hashed")).thenReturn(true);

        assertThat(userService.authenticate(new LoginRequest("Ana@example.com", "Passw0rd123"))).isSameAs(user);
    }

    @Test
    void authenticateFailsOnWrongPasswordOrUnknownEmail() {
        User user = new User("Ana", "ana@example.com", "hashed", Role.USER);
        when(userRepository.findByEmail("ana@example.com")).thenReturn(Optional.of(user));
        when(userRepository.findByEmail("ghost@example.com")).thenReturn(Optional.empty());
        when(passwordEncoder.matches("bad", "hashed")).thenReturn(false);

        assertThatThrownBy(() -> userService.authenticate(new LoginRequest("ana@example.com", "bad")))
                .isInstanceOf(InvalidCredentialsException.class);
        assertThatThrownBy(() -> userService.authenticate(new LoginRequest("ghost@example.com", "x")))
                .isInstanceOf(InvalidCredentialsException.class);
    }
}
