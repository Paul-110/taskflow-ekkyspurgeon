package com.spurgeon.taskflow.dto;

import com.spurgeon.taskflow.domain.TaskPriority;
import com.spurgeon.taskflow.domain.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record CreateTaskRequest(
    @NotBlank(message = "Title is required")
    String title,
    String description,
    @NotNull(message = "Status is required")
    TaskStatus status,
    @NotNull(message = "Priority is required")
    TaskPriority priority,
    UUID assigneeId,
    String dueDate
) {}
