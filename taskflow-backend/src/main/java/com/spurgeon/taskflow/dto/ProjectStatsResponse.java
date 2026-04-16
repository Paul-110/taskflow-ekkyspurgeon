package com.spurgeon.taskflow.dto;

public record ProjectStatsResponse(
        long total,
        long todo,
        long in_progress,
        long done
) {}
