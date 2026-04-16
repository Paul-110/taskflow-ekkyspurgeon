package com.spurgeon.taskflow.dto;

import java.util.List;
import java.util.UUID;

public record ProjectResponse(
    UUID id,
    String name,
    String description,
    UUID ownerId,
    String createdAt
) {}
