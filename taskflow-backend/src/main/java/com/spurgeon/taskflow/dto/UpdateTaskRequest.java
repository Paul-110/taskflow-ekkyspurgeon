package com.spurgeon.taskflow.dto;

import com.spurgeon.taskflow.domain.TaskPriority;
import com.spurgeon.taskflow.domain.TaskStatus;

import java.util.UUID;

public record UpdateTaskRequest(
    String title,
    String description,
    TaskStatus status,
    TaskPriority priority,
    UUID assigneeId,
    String dueDate
) {}
