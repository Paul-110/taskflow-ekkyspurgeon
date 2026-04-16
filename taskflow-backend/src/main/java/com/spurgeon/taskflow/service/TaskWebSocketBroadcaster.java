package com.spurgeon.taskflow.service;

import com.spurgeon.taskflow.domain.Task;
import com.spurgeon.taskflow.dto.TaskDTO;
import com.spurgeon.taskflow.event.TaskUpdatedEvent;
import lombok.RequiredArgsConstructor;
import org.springframework.context.event.EventListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class TaskWebSocketBroadcaster {

    private final SimpMessagingTemplate messagingTemplate;

    @EventListener
    public void handleTaskUpdated(TaskUpdatedEvent event) {
        Task task = event.getTask();
        TaskDTO taskDTO = new TaskDTO(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getStatus(),
                task.getPriority(),
                task.getProject().getId(),
                task.getAssignee() != null ? task.getAssignee().getId() : null,
                task.getDueDate()
        );

        String destination = "/topic/projects/" + task.getProject().getId();
        messagingTemplate.convertAndSend(destination, taskDTO);
    }
}
