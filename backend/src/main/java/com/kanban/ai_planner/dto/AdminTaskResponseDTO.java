
package com.kanban.ai_planner.dto;

import com.kanban.ai_planner.model.Priority;
import com.kanban.ai_planner.model.TaskStatus;

import java.time.LocalDateTime;

public record AdminTaskResponseDTO(
        String id,
        String title,
        String description,
        TaskStatus status,
        Priority priority,
        String assignedUserId,
        String assignedUserName,
        String assignedUserEmail,
        String createdBy,
        LocalDateTime createdAt
) {}
