package com.kanban.ai_planner.service;

import com.kanban.ai_planner.dto.AnalyticsResponse;
import com.kanban.ai_planner.dto.AnalyticsResponse.DayCount;
import com.kanban.ai_planner.dto.AnalyticsResponse.TaskTime;
import com.kanban.ai_planner.model.Task;
import com.kanban.ai_planner.model.TaskStatus;
import com.kanban.ai_planner.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final TaskRepository repository;

    public AnalyticsResponse getAnalytics(String userId) {
        List<Task> tasks = repository.findByUserId(userId);

        Map<String, Long> byStatus = new LinkedHashMap<>();
        for (TaskStatus s : TaskStatus.values()) {
            byStatus.put(s.name(), tasks.stream().filter(t -> t.getStatus() == s).count());
        }

        int totalTime = tasks.stream().mapToInt(Task::getTimeSpent).sum();

        List<DayCount> perDay = new ArrayList<>();
        LocalDate today = LocalDate.now();
        for (int i = 6; i >= 0; i--) {
            LocalDate day = today.minusDays(i);
            long count = tasks.stream()
                    .filter(t -> t.getCompletedAt() != null && t.getCompletedAt().toLocalDate().equals(day))
                    .count();
            perDay.add(new DayCount(day.toString(), count));
        }

        List<TaskTime> top = tasks.stream()
                .filter(t -> t.getTimeSpent() > 0)
                .sorted(Comparator.comparingInt(Task::getTimeSpent).reversed())
                .limit(5)
                .map(t -> new TaskTime(t.getTitle(), t.getTimeSpent()))
                .toList();

        // Bottleneck: the in-flight column holding the most work
        long inProgress = byStatus.get("IN_PROGRESS");
        long review = byStatus.get("REVIEW");
        String bottleneck = (inProgress == 0 && review == 0) ? "None"
                : (review > inProgress ? "REVIEW" : "IN_PROGRESS");

        return new AnalyticsResponse(byStatus, tasks.size(), byStatus.get("DONE"), totalTime, bottleneck, perDay, top);
    }
}
