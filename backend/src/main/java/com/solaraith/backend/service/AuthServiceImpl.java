package com.solaraith.backend.service;

import com.solaraith.backend.dto.AuthResponse;
import com.solaraith.backend.dto.LoginRequest;
import com.solaraith.backend.dto.RegisterRequest;
import com.solaraith.backend.dto.UserResponse;
import com.solaraith.backend.entity.User;
import com.solaraith.backend.exception.DuplicateResourceException;
import com.solaraith.backend.exception.InvalidCredentialsException;
import com.solaraith.backend.exception.ResourceNotFoundException;
import com.solaraith.backend.repository.UserRepository;
import com.solaraith.backend.security.JwtService;
import com.solaraith.backend.security.UserPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthServiceImpl(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String trimmedUsername = request.getUsername().trim();
        String trimmedEmail = request.getEmail().trim().toLowerCase();

        if (userRepository.existsByUsername(trimmedUsername)) {
            throw new DuplicateResourceException("Username '" + trimmedUsername + "' is already taken");
        }

        if (userRepository.existsByEmail(trimmedEmail)) {
            throw new DuplicateResourceException("Email '" + trimmedEmail + "' is already registered");
        }

        String encodedPassword = passwordEncoder.encode(request.getPassword());
        User newUser = new User(trimmedUsername, trimmedEmail, encodedPassword);
        User savedUser = userRepository.save(newUser);

        UserPrincipal principal = UserPrincipal.create(savedUser);
        String token = jwtService.generateToken(principal);

        return new AuthResponse(
                token,
                UserResponse.fromEntity(savedUser),
                jwtService.getExpirationTime()
        );
    }

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String identifier = request.getUsernameOrEmail().trim();

        User user = userRepository.findByUsername(identifier)
                .or(() -> userRepository.findByEmail(identifier.toLowerCase()))
                .orElseThrow(() -> new InvalidCredentialsException("Invalid credentials provided"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new InvalidCredentialsException("Invalid credentials provided");
        }

        UserPrincipal principal = UserPrincipal.create(user);
        String token = jwtService.generateToken(principal);

        return new AuthResponse(
                token,
                UserResponse.fromEntity(user),
                jwtService.getExpirationTime()
        );
    }

    @Override
    @Transactional(readOnly = true)
    public UserResponse getCurrentUser(UserPrincipal userPrincipal) {
        if (userPrincipal == null || userPrincipal.getId() == null) {
            throw new InvalidCredentialsException("No authenticated user present");
        }

        User user = userRepository.findById(userPrincipal.getId())
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userPrincipal.getId()));

        return UserResponse.fromEntity(user);
    }
}
