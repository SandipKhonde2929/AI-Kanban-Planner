
package com.kanban.ai_planner.dto;

import java.time.LocalDateTime;

public record UserResponseDTO(
        String id,
        String name,
        String email,
        String role,
        LocalDateTime createdAt
) {}
