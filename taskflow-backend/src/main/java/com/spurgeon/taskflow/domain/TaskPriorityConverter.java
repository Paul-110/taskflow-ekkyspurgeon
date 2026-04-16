package com.spurgeon.taskflow.domain;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = true)
public class TaskPriorityConverter implements AttributeConverter<TaskPriority, String> {

    @Override
    public String convertToDatabaseColumn(TaskPriority priority) {
        if (priority == null) return null;
        return priority.getValue();
    }

    @Override
    public TaskPriority convertToEntityAttribute(String value) {
        if (value == null) return null;
        return TaskPriority.fromValue(value);
    }
}
