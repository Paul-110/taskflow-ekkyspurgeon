package com.spurgeon.taskflow.domain;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class TaskStatusConverter implements AttributeConverter<TaskStatus, String> {

    @Override
    public String convertToDatabaseColumn(TaskStatus status) {
        if (status == null) return null;
        return status.getValue();
    }

    @Override
    public TaskStatus convertToEntityAttribute(String value) {
        if (value == null) return null;
        return TaskStatus.fromValue(value);
    }
}
