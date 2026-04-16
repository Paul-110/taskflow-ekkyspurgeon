package com.spurgeon.taskflow.service;

import com.spurgeon.taskflow.domain.Project;
import com.spurgeon.taskflow.domain.User;
import com.spurgeon.taskflow.domain.TaskStatus;
import com.spurgeon.taskflow.dto.*;
import com.spurgeon.taskflow.repository.ProjectRepository;
import com.spurgeon.taskflow.repository.TaskRepository;
import com.spurgeon.taskflow.repository.UserRepository;
import com.spurgeon.taskflow.mapper.ProjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final TaskRepository taskRepository;
    private final ProjectMapper projectMapper;

    public Page<ProjectResponse> getProjectsForUser(UUID userId, Pageable pageable) {
        log.debug("Fetching projects for user: {}", userId);
        return projectRepository.findDistinctByOwnerIdOrTasksAssigneeId(userId, userId, pageable)
                .map(projectMapper::toResponse);
    }

    public ProjectStatsResponse getProjectStats(UUID projectId, UUID userId) {
        log.debug("Fetching project stats for project {}: user {}", projectId, userId);
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));
        
        List<Object[]> stats = taskRepository.countByStatusForProject(projectId);
        long total = 0, todo = 0, inProgress = 0, done = 0;
        
        for (Object[] stat : stats) {
            TaskStatus status = (TaskStatus) stat[0];
            long count = (Long) stat[1];
            total += count;
            if (status == TaskStatus.TODO) todo += count;
            else if (status == TaskStatus.IN_PROGRESS) inProgress += count;
            else if (status == TaskStatus.DONE) done += count;
        }
        
        return new ProjectStatsResponse(total, todo, inProgress, done);
    }

    public ProjectDetailResponse getProjectById(UUID projectId) {
        log.debug("Fetching project details for ID: {}", projectId);
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));
        return projectMapper.toDetailResponse(project);
    }

    public ProjectResponse createProject(CreateProjectRequest request, UUID ownerId) {
        log.info("Creating project '{}' for owner: {}", request.name(), ownerId);
        User owner = userRepository.findById(ownerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        Project project = Project.builder()
                .name(request.name())
                .description(request.description())
                .owner(owner)
                .build();

        Project saved = projectRepository.save(project);
        log.debug("Project created with ID: {}", saved.getId());
        return projectMapper.toResponse(saved);
    }

    public ProjectResponse updateProject(UUID projectId, UpdateProjectRequest request, UUID userId) {
        log.info("Updating project: {}", projectId);
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));

        if (!project.getOwner().getId().equals(userId)) {
            log.warn("User {} attempted to modify project {} without adequate permissions", userId, projectId);
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the owner can update this project");
        }

        if (request.name() != null) project.setName(request.name());
        if (request.description() != null) project.setDescription(request.description());

        Project saved = projectRepository.save(project);
        log.debug("Project updated: {}", saved.getId());
        return projectMapper.toResponse(saved);
    }

    public void deleteProject(UUID projectId, UUID userId) {
        log.info("Deleting project: {}", projectId);
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));

        if (!project.getOwner().getId().equals(userId)) {
            log.warn("User {} attempted to delete project {} without adequate permissions", userId, projectId);
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only the owner can delete this project");
        }

        projectRepository.delete(project);
        log.debug("Project deleted successfully: {}", projectId);
    }
}
