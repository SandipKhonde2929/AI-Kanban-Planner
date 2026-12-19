package com.kanban.ai_planner.dto;

import com.kanban.ai_planner.model.Priority;
import com.kanban.ai_planner.model.TaskStatus;

import java.time.LocalDateTime;
import java.util.List;

public record TaskResponseDTO(
        String id,
        String title,
        String description,
        TaskStatus status,
        Priority priority,
        List<SubTaskDTO> subTasks,
        int timeSpent,
        String summary,
        LocalDateTime createdAt,
        LocalDateTime completedAt
) {}
