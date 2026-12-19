package com.kanban.ai_planner.service;

import com.kanban.ai_planner.model.SubTask;
import com.kanban.ai_planner.model.Task;
import com.kanban.ai_planner.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.util.List;

/** Runs on a background thread so moving a card to DONE never waits for Gemini. */
@Slf4j
@Service
@RequiredArgsConstructor
public class AiSummaryService {

    private final TaskRepository repository;
    private final GeminiService gemini;

    @Async("aiExecutor")
    public void generateSummary(String taskId) {
        if (!gemini.isConfigured()) {
            log.info("Gemini key not set, skipping summary for task {}", taskId);
            return;
        }
        try {
            Task task = repository.findById(taskId).orElse(null);
            if (task == null) return;
            List<String> subs = task.getSubTasks().stream().map(SubTask::getTitle).toList();
            String summary = gemini.summarize(task.getTitle(), task.getDescription(), subs, task.getTimeSpent());
            // reload to avoid overwriting changes made while the AI call was running
            repository.findById(taskId).ifPresent(fresh -> {
                if (fresh.getStatus() == com.kanban.ai_planner.model.TaskStatus.DONE) {
                    fresh.setSummary(summary);
                    repository.save(fresh);
                }
            });
        } catch (Exception e) {
            log.warn("Could not generate summary for task {}: {}", taskId, e.getMessage());
        }
    }
}
