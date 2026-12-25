package com.jeemock.jee_mock.service;

import com.jeemock.jee_mock.dto.LoginRequest;
import com.jeemock.jee_mock.dto.LoginResponse;
import com.jeemock.jee_mock.entity.User;
import com.jeemock.jee_mock.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import com.jeemock.jee_mock.dto.RegisterRequest;
import java.util.regex.Pattern;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new org.springframework.security.authentication
                                .BadCredentialsException("Invalid email or password"));

        if (!passwordEncoder.matches(
                request.getPassword(), user.getPassword())) {
            throw new org.springframework.security.authentication
                    .BadCredentialsException("Invalid email or password");
        }

        return new LoginResponse(
                "Login successful",
                user.getId(),
                user.getEmail()
        );
    }
    public LoginResponse register(RegisterRequest request) {

        if (request.getEmail() == null
                || request.getEmail().isBlank()
                || request.getPassword() == null
                || request.getPassword().length() < 8) {
            throw new IllegalArgumentException(
                    "A valid email and password of at least 8 characters are required");
        }

        String email = request.getEmail().trim().toLowerCase();

        if (!Pattern.matches(
                "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$",
                email)) {
            throw new IllegalArgumentException("Invalid email address");
        }

        if (userRepository.findByEmail(email).isPresent()) {
            throw new IllegalArgumentException("Email is already registered");
        }

        User user = new User();
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.getPassword()));

        User savedUser = userRepository.save(user);

        return new LoginResponse(
                "Registration successful",
                savedUser.getId(),
                savedUser.getEmail()
        );
    }
}