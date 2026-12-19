
package com.kanban.ai_planner.dto;

import com.kanban.ai_planner.model.Priority;
import com.kanban.ai_planner.model.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record AdminTaskUpdateDTO(

        @NotBlank(message = "Title is required")
        @Size(max = 200, message = "Title is too long")
        String title,

        @Size(max = 2000)
        String description,

        @NotNull(message = "Priority is required")
        Priority priority,

        @NotNull(message = "Status is required")
        TaskStatus status,

        @NotBlank(message = "Please select a user")
        String assignedUserId

) {}
