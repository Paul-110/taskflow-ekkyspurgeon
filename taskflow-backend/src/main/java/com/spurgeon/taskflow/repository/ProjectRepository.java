package com.spurgeon.taskflow.repository;

import com.spurgeon.taskflow.domain.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.UUID;

@Repository
public interface ProjectRepository extends JpaRepository<Project, UUID> {
    
    @Query("SELECT DISTINCT p FROM Project p LEFT JOIN p.tasks t " +
           "WHERE p.owner.id = :userId OR t.assignee.id = :userId")
    Page<Project> findProjectsRelatedToUser(@Param("userId") UUID userId, Pageable pageable);

    Page<Project> findDistinctByOwnerIdOrTasksAssigneeId(UUID ownerId, UUID assigneeId, Pageable pageable);
}
