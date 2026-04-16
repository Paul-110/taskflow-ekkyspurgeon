package com.spurgeon.taskflow.service;

import com.spurgeon.taskflow.domain.Project;
import com.spurgeon.taskflow.domain.Task;
import com.spurgeon.taskflow.domain.User;
import com.spurgeon.taskflow.dto.*;
import com.spurgeon.taskflow.event.TaskUpdatedEvent;
import com.spurgeon.taskflow.repository.ProjectRepository;
import com.spurgeon.taskflow.repository.TaskRepository;
import com.spurgeon.taskflow.repository.UserRepository;
import com.spurgeon.taskflow.mapper.TaskMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Slf4j
@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final ApplicationEventPublisher eventPublisher;
    private final TaskMapper taskMapper;

    public Page<TaskResponse> getTasksByProject(UUID projectId, TaskStatus status, UUID assigneeId, Pageable pageable) {
        log.debug("Fetching tasks for project ID: {} with status: {} and assigneeId: {}", projectId, status, assigneeId);
        return taskRepository.findByProjectWithFilters(projectId, status, assigneeId, pageable)
                .map(taskMapper::toResponse);
    }

    public TaskResponse createTask(UUID projectId, CreateTaskRequest request, UUID creatorId) {
        log.info("Creating task for project: {} by creator: {}", projectId, creatorId);
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));

        User creator = userRepository.findById(creatorId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Creator not found"));

        User assignee = null;
        if (request.assigneeId() != null) {
            assignee = userRepository.findById(request.assigneeId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assignee not found"));
        }

        Task task = Task.builder()
                .title(request.title())
                .description(request.description())
                .status(request.status())
                .priority(request.priority())
                .project(project)
                .assignee(assignee)
                .createdBy(creator)
                .dueDate(request.dueDate() != null ? LocalDate.parse(request.dueDate()) : null)
                .build();

        Task saved = taskRepository.save(task);
        log.debug("Task created successfully with ID: {}", saved.getId());
        eventPublisher.publishEvent(new TaskUpdatedEvent(this, saved));
        return taskMapper.toResponse(saved);
    }

    public TaskResponse updateTask(UUID taskId, UpdateTaskRequest request) {
        log.info("Updating task ID: {}", taskId);
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));

        if (request.title() != null) task.setTitle(request.title());
        if (request.description() != null) task.setDescription(request.description());
        if (request.status() != null) task.setStatus(request.status());
        if (request.priority() != null) task.setPriority(request.priority());
        if (request.dueDate() != null) task.setDueDate(LocalDate.parse(request.dueDate()));
        if (request.assigneeId() != null) {
            User assignee = userRepository.findById(request.assigneeId())
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assignee not found"));
            task.setAssignee(assignee);
        }

        Task saved = taskRepository.save(task);
        log.debug("Task updated successfully: {}", saved.getId());
        eventPublisher.publishEvent(new TaskUpdatedEvent(this, saved));
        return taskMapper.toResponse(saved);
    }

    public void deleteTask(UUID taskId, UUID userId) {
        log.info("Deleting task ID: {} by user: {}", taskId, userId);
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));

        boolean isProjectOwner = task.getProject().getOwner().getId().equals(userId);
        boolean isTaskCreator = task.getCreatedBy().getId().equals(userId);

        if (!isProjectOwner && !isTaskCreator) {
            log.warn("User {} unauthorized to delete task {}", userId, taskId);
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only project owner or task creator can delete tasks");
        }

        taskRepository.delete(task);
        log.debug("Task deleted successfully: {}", taskId);
    }
}
