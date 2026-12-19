package com.kanban.ai_planner.service;

import com.kanban.ai_planner.dto.SubTaskDTO;
import com.kanban.ai_planner.dto.TaskRequestDTO;
import com.kanban.ai_planner.dto.TaskResponseDTO;
import com.kanban.ai_planner.exception.ResourceNotFoundException;
import com.kanban.ai_planner.model.Priority;
import com.kanban.ai_planner.model.SubTask;
import com.kanban.ai_planner.model.Task;
import com.kanban.ai_planner.model.TaskStatus;
import com.kanban.ai_planner.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TaskServiceImpl implements TaskService {

    private final TaskRepository repository;
    private final AiSummaryService aiSummaryService;

    @Override
    public TaskResponseDTO create(String userId, TaskRequestDTO dto) {
        Task task = new Task();
        task.setUserId(userId);
        task.setTitle(dto.title().trim());
        task.setDescription(dto.description());
        task.setPriority(dto.priority() != null ? dto.priority() : Priority.MEDIUM);
        task.setSubTasks(toSubTasks(dto.subTasks()));
        task.setCreatedAt(LocalDateTime.now());
        TaskStatus status = dto.status() != null ? dto.status() : TaskStatus.TODO;
        boolean becameDone = applyStatus(task, status);
        Task saved = repository.save(task);
        if (becameDone) aiSummaryService.generateSummary(saved.getId());
        return toDTO(saved);
    }

    @Override
    public List<TaskResponseDTO> createMany(String userId, List<TaskRequestDTO> dtos) {
        return dtos.stream().map(d -> create(userId, d)).toList();
    }

    @Override
    public List<TaskResponseDTO> getAll(String userId, TaskStatus status) {
        List<Task> tasks = (status == null)
                ? repository.findByUserId(userId)
                : repository.findByUserIdAndStatus(userId, status);
        return tasks.stream()
                .sorted(Comparator.comparing(Task::getCreatedAt))
                .map(this::toDTO)
                .toList();
    }

    @Override
    public TaskResponseDTO getById(String userId, String id) {
        return toDTO(find(userId, id));
    }

    @Override
    public TaskResponseDTO update(String userId, String id, TaskRequestDTO dto) {
        Task task = find(userId, id);
        task.setTitle(dto.title().trim());
        task.setDescription(dto.description());
        if (dto.priority() != null) task.setPriority(dto.priority());
        if (dto.subTasks() != null) task.setSubTasks(toSubTasks(dto.subTasks()));
        boolean becameDone = dto.status() != null && applyStatus(task, dto.status());
        Task saved = repository.save(task);
        if (becameDone) aiSummaryService.generateSummary(saved.getId());
        return toDTO(saved);
    }

    @Override
    public TaskResponseDTO updateStatus(String userId, String id, TaskStatus status) {
        Task task = find(userId, id);
        boolean becameDone = applyStatus(task, status);
        Task saved = repository.save(task);
        if (becameDone) aiSummaryService.generateSummary(saved.getId());
        return toDTO(saved);
    }

    @Override
    public TaskResponseDTO addTime(String userId, String id, int minutes) {
        Task task = find(userId, id);
        task.setTimeSpent(Math.max(0, task.getTimeSpent() + minutes));
        return toDTO(repository.save(task));
    }

    @Override
    public TaskResponseDTO toggleSubTask(String userId, String id, String subTaskId) {
        Task task = find(userId, id);
        SubTask sub = task.getSubTasks().stream()
                .filter(s -> s.getId().equals(subTaskId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Sub-task not found: " + subTaskId));
        sub.setCompleted(!sub.isCompleted());
        return toDTO(repository.save(task));
    }

    @Override
    public void delete(String userId, String id) {
        repository.delete(find(userId, id));
    }

    // ---------- helpers ----------

    private Task find(String userId, String id) {
        return repository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found: " + id));
    }

    /** Sets status and completedAt. Returns true only when the task has just become DONE. */
    private boolean applyStatus(Task task, TaskStatus newStatus) {
        TaskStatus old = task.getStatus();
        task.setStatus(newStatus);
        if (newStatus == TaskStatus.DONE && old != TaskStatus.DONE) {
            task.setCompletedAt(LocalDateTime.now());
            task.setSummary(null);
            return true;
        }
        if (newStatus != TaskStatus.DONE) {
            task.setCompletedAt(null);
        }
        return false;
    }

    private List<SubTask> toSubTasks(List<SubTaskDTO> dtos) {
        List<SubTask> list = new ArrayList<>();
        if (dtos == null) return list;
        for (SubTaskDTO d : dtos) {
            String id = (d.id() == null || d.id().isBlank()) ? UUID.randomUUID().toString() : d.id();
            list.add(new SubTask(id, d.title().trim(), d.completed()));
        }
        return list;
    }

    private TaskResponseDTO toDTO(Task t) {
        List<SubTaskDTO> subs = t.getSubTasks() == null ? List.of()
                : t.getSubTasks().stream().map(s -> new SubTaskDTO(s.getId(), s.getTitle(), s.isCompleted())).toList();
        return new TaskResponseDTO(t.getId(), t.getTitle(), t.getDescription(), t.getStatus(), t.getPriority(),
                subs, t.getTimeSpent(), t.getSummary(), t.getCreatedAt(), t.getCompletedAt());
    }
}
