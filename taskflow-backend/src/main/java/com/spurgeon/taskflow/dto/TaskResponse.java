package com.spurgeon.taskflow.dto;

import com.spurgeon.taskflow.domain.TaskPriority;
import com.spurgeon.taskflow.domain.TaskStatus;

import java.util.UUID;

public record TaskResponse(
    UUID id,
    String title,
    String description,
    TaskStatus status,
    TaskPriority priority,
    UUID projectId,
    UUID assigneeId,
    String assigneeName,
    String dueDate,
    String createdAt,
    String updatedAt
) {}
