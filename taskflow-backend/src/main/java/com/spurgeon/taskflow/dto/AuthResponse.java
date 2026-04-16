package com.spurgeon.taskflow.dto;

public record AuthResponse(
    String token,
    UserResponse user
) {}
