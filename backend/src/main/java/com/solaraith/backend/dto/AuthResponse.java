package com.solaraith.backend.dto;

public class AuthResponse {

    private String token;
    private String tokenType = "Bearer";
    private UserResponse user;
    private long expiresIn;

    public AuthResponse() {
    }

    public AuthResponse(String token, UserResponse user, long expiresIn) {
        this.token = token;
        this.tokenType = "Bearer";
        this.user = user;
        this.expiresIn = expiresIn;
    }

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }

    public String getTokenType() {
        return tokenType;
    }

    public void setTokenType(String tokenType) {
        this.tokenType = tokenType;
    }

    public UserResponse getUser() {
        return user;
    }

    public void setUser(UserResponse user) {
        this.user = user;
    }

    public long getExpiresIn() {
        return expiresIn;
    }

    public void setExpiresIn(long expiresIn) {
        this.expiresIn = expiresIn;
    }
}
