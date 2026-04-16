package com.spurgeon.taskflow.controller;

import com.spurgeon.taskflow.domain.User;
import com.spurgeon.taskflow.dto.*;
import com.spurgeon.taskflow.repository.UserRepository;
import com.spurgeon.taskflow.service.ProjectService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@RestController
@RequestMapping("/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;
    private final UserRepository userRepository;

    @GetMapping
    public Page<ProjectResponse> getProjects(Pageable pageable, @AuthenticationPrincipal UserDetails principal) {
        UUID userId = resolveUserId(principal);
        return projectService.getProjectsForUser(userId, pageable);
    }

    @GetMapping("/{id}/stats")
    public ProjectStatsResponse getProjectStats(@PathVariable UUID id, @AuthenticationPrincipal UserDetails principal) {
        UUID userId = resolveUserId(principal);
        return projectService.getProjectStats(id, userId);
    }

    @GetMapping("/{id}")
    public ProjectDetailResponse getProject(@PathVariable UUID id) {
        return projectService.getProjectById(id);
    }

    @PostMapping
    public ResponseEntity<ProjectResponse> createProject(
            @Valid @RequestBody CreateProjectRequest request,
            @AuthenticationPrincipal UserDetails principal
    ) {
        UUID userId = resolveUserId(principal);
        ProjectResponse response = projectService.createProject(request, userId);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PatchMapping("/{id}")
    public ProjectResponse updateProject(
            @PathVariable UUID id,
            @RequestBody UpdateProjectRequest request,
            @AuthenticationPrincipal UserDetails principal
    ) {
        UUID userId = resolveUserId(principal);
        return projectService.updateProject(id, request, userId);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProject(
            @PathVariable UUID id,
            @AuthenticationPrincipal UserDetails principal
    ) {
        UUID userId = resolveUserId(principal);
        projectService.deleteProject(id, userId);
        return ResponseEntity.noContent().build();
    }

    private UUID resolveUserId(UserDetails principal) {
        return userRepository.findByEmail(principal.getUsername())
                .map(User::getId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "User not found"));
    }
}
