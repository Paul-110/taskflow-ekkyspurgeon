package com.spurgeon.taskflow.dto;

import com.spurgeon.taskflow.domain.TaskPriority;
import com.spurgeon.taskflow.domain.TaskStatus;

import java.time.LocalDate;
import java.util.UUID;

public record TaskDTO(
    UUID id,
    String title,
    String description,
    TaskStatus status,
    TaskPriority priority,
    UUID projectId,
    UUID assigneeId,
    LocalDate dueDate
) {}
