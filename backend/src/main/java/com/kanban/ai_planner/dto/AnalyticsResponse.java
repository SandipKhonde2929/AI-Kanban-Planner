package com.kanban.ai_planner.dto;

import java.util.List;
import java.util.Map;

public record AnalyticsResponse(
        Map<String, Long> tasksByStatus,
        long totalTasks,
        long completedTasks,
        int totalTimeSpent,
        String bottleneck,
        List<DayCount> completedPerDay,
        List<TaskTime> topTimeTasks
) {
    public record DayCount(String date, long count) {}
    public record TaskTime(String title, int minutes) {}
}
                                                                                        