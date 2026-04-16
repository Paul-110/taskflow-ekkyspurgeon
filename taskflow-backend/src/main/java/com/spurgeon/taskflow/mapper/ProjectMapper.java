package com.spurgeon.taskflow.mapper;

import com.spurgeon.taskflow.domain.Project;
import com.spurgeon.taskflow.dto.ProjectDetailResponse;
import com.spurgeon.taskflow.dto.ProjectResponse;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE, uses = {TaskMapper.class})
public interface ProjectMapper {

    @Mapping(source = "owner.id", target = "ownerId")
    ProjectResponse toResponse(Project project);

    @Mapping(source = "owner.id", target = "ownerId")
    ProjectDetailResponse toDetailResponse(Project project);
}
