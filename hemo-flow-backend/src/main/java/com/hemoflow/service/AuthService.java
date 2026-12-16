package com.hemoflow.service;

import com.hemoflow.dto.AuthResponse;
import com.hemoflow.dto.LoginRequest;
import com.hemoflow.dto.RegisterRequest;
import com.hemoflow.entity.Role;
import com.hemoflow.entity.User;
import com.hemoflow.exception.ApiException;
import com.hemoflow.repository.UserRepository;
import com.hemoflow.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists");
        }

        User user = User.builder()
                .fullName(request.getFullName().trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(Role.DONOR)
                .bloodGroup(request.getBloodGroup().trim().toUpperCase())
                .build();

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved);
        return toAuthResponse(saved, token);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String normalizedEmail = request.getEmail().trim().toLowerCase();
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        }

        if (request.getExpectedRole() != null && user.getRole() != request.getExpectedRole()) {
            String message = request.getExpectedRole() == Role.DOCTOR
                    ? "Access denied: Clinical Command requires DOCTOR credentials"
                    : "Access denied: Donor Portal requires DONOR credentials";
            throw new ApiException(HttpStatus.FORBIDDEN, message);
        }

        String token = jwtService.generateToken(user);
        return toAuthResponse(user, token);
    }

    private AuthResponse toAuthResponse(User user, String token) {
        return AuthResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .role(user.getRole())
                .bloodGroup(user.getBloodGroup())
                .token(token)
                .build();
    }
}
