package com.kanban.ai_planner.service;

import com.kanban.ai_planner.dto.TaskRequestDTO;
import com.kanban.ai_planner.dto.TaskResponseDTO;
import com.kanban.ai_planner.model.TaskStatus;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AiPlannerService {

    private final GeminiService gemini;
    private final TaskService taskService;

    /** Goal in, 5 to 6 tasks out, saved directly into the To-Do column. */
    public List<TaskResponseDTO> breakdown(String userId, String goal) {
        List<TaskRequestDTO> dtos = gemini.breakdown(goal).stream()
                .map(i -> new TaskRequestDTO(
                        i.title().trim(),
                        i.description(),
                        TaskStatus.TODO,
                        i.priorityEnum(),
                        List.of()))
                .toList();
        return taskService.createMany(userId, dtos);
    }
}
