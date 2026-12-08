package com.solaraith.backend.service;

import com.solaraith.backend.dto.AuthResponse;
import com.solaraith.backend.dto.LoginRequest;
import com.solaraith.backend.dto.RegisterRequest;
import com.solaraith.backend.dto.UserResponse;
import com.solaraith.backend.security.UserPrincipal;

public interface AuthService {

    AuthResponse register(RegisterRequest request);

    AuthResponse login(LoginRequest request);

    UserResponse getCurrentUser(UserPrincipal userPrincipal);
}
