package com.kanban.ai_planner.dto;

import com.kanban.ai_planner.model.Priority;
import com.kanban.ai_planner.model.TaskStatus;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public record TaskRequestDTO(
        @NotBlank(message = "Title is required") @Size(max = 200, message = "Title is too long") String title,
        @Size(max = 2000) String description,
        TaskStatus status,
        Priority priority,
        @Valid List<SubTaskDTO> subTasks
) {}
