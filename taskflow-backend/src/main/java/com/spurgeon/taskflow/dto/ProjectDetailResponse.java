package com.spurgeon.taskflow.dto;

import java.util.List;
import java.util.UUID;

public record ProjectDetailResponse(
    UUID id,
    String name,
    String description,
    UUID ownerId,
    String createdAt,
    List<TaskResponse> tasks
) {}
