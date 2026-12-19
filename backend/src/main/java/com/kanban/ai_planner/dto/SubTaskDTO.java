package com.kanban.ai_planner.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record SubTaskDTO(
        String id,
        @NotBlank(message = "Sub-task title is required") @Size(max = 200) String title,
        boolean completed
) {}
