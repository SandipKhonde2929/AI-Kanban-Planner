
package com.kanban.ai_planner.dto;

import java.util.List;

public record AdminTeamAnalyticsDTO(
        long totalAssignedTasks,
        long pendingTasks,
        long inProgressTasks,
        long reviewTasks,
        long completedTasks,
        List<UserProgress> users
) {
    public record UserProgress(
            String userId,
            String name,
            String email,
            long totalTasks,
            long pendingTasks,
            long inProgressTasks,
            long reviewTasks,
            long completedTasks,
            double completionPercentage
    ) {}
}
