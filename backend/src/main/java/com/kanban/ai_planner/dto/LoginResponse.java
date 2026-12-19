
package com.kanban.ai_planner.dto;

public record LoginResponse(
        String token,
        String name,
        String email,
        String role
) {}
