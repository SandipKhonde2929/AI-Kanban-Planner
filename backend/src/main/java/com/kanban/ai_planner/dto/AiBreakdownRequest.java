package com.kanban.ai_planner.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AiBreakdownRequest(
        @NotBlank(message = "Goal is required") @Size(max = 500, message = "Goal is too long") String goal
) {}
