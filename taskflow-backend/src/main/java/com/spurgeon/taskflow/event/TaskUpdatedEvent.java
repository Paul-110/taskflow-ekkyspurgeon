package com.spurgeon.taskflow.event;

import com.spurgeon.taskflow.domain.Task;
import lombok.Getter;
import org.springframework.context.ApplicationEvent;

@Getter
public class TaskUpdatedEvent extends ApplicationEvent {
    private final Task task;

    public TaskUpdatedEvent(Object source, Task task) {
        super(source);
        this.task = task;
    }
}
