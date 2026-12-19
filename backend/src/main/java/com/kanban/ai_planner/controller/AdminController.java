
package com.kanban.ai_planner.controller;

import com.kanban.ai_planner.dto.AdminTaskRequestDTO;
import com.kanban.ai_planner.dto.AdminTaskUpdateDTO;
import com.kanban.ai_planner.dto.AdminTaskResponseDTO;
import com.kanban.ai_planner.dto.AdminTeamAnalyticsDTO;
import com.kanban.ai_planner.dto.UserResponseDTO;
import com.kanban.ai_planner.model.Task;
import com.kanban.ai_planner.model.TaskStatus;
import com.kanban.ai_planner.model.User;
import com.kanban.ai_planner.repository.TaskRepository;
import com.kanban.ai_planner.repository.UserRepository;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.security.core.Authentication;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepository;
    private final TaskRepository taskRepository;

    // ---------------- USERS ----------------

    @GetMapping("/users")
    public List<UserResponseDTO> getAllUsers() {
        return userRepository.findAll()
                .stream()
                .map(this::toDTO)
                .toList();
    }

    // ---------------- ASSIGN TASK ----------------

    @PostMapping("/tasks")
    @ResponseStatus(HttpStatus.CREATED)
    public AdminTaskResponseDTO assignTask(
            @Valid @RequestBody AdminTaskRequestDTO dto,
            Authentication auth
    ) {
        User assignedUser = getRegularUser(dto.assignedUserId());

        Task task = new Task();
        task.setTitle(dto.title().trim());
        task.setDescription(dto.description());
        task.setPriority(dto.priority());
        task.setStatus(TaskStatus.TODO);
        task.setUserId(assignedUser.getId());
        task.setCreatedBy(auth.getName());
        task.setCreatedAt(LocalDateTime.now());

        Task saved = taskRepository.save(task);

        return toTaskDTO(saved, assignedUser);
    }

    // ---------------- SEARCH AND FILTER TASKS ----------------

    @GetMapping("/tasks")
    public List<AdminTaskResponseDTO> getAllAssignedTasks(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String userId,
            @RequestParam(required = false) TaskStatus status,
            @RequestParam(required = false) com.kanban.ai_planner.model.Priority priority,
            Authentication auth
    ) {
        return taskRepository.findAll()
                .stream()

                // Only tasks created by the logged-in admin
                .filter(task -> auth.getName().equals(task.getCreatedBy()))

                // Search by title
                .filter(task -> search == null || search.isBlank()
                        || (task.getTitle() != null
                        && task.getTitle().toLowerCase()
                        .contains(search.trim().toLowerCase())))

                // Filter by assigned user
                .filter(task -> userId == null || userId.isBlank()
                        || userId.equals(task.getUserId()))

                // Filter by status
                .filter(task -> status == null || status == task.getStatus())

                // Filter by priority
                .filter(task -> priority == null || priority == task.getPriority())

                .map(task -> {
                    User user = userRepository.findById(task.getUserId())
                            .orElse(null);
                    return toTaskDTO(task, user);
                })
                .toList();
    }

    // ---------------- EDIT ASSIGNED TASK ----------------

    @PutMapping("/tasks/{id}")
    public AdminTaskResponseDTO updateAssignedTask(
            @PathVariable String id,
            @Valid @RequestBody AdminTaskUpdateDTO dto,
            Authentication auth
    ) {
        Task task = findAdminTask(id, auth.getName());

        User assignedUser = getRegularUser(dto.assignedUserId());

        task.setTitle(dto.title().trim());
        task.setDescription(dto.description());
        task.setPriority(dto.priority());
        task.setUserId(assignedUser.getId());

        TaskStatus oldStatus = task.getStatus();
        task.setStatus(dto.status());

        if (dto.status() == TaskStatus.DONE && oldStatus != TaskStatus.DONE) {
            task.setCompletedAt(LocalDateTime.now());
        } else if (dto.status() != TaskStatus.DONE) {
            task.setCompletedAt(null);
        }

        Task saved = taskRepository.save(task);

        return toTaskDTO(saved, assignedUser);
    }

    // ---------------- DELETE ASSIGNED TASK ----------------

    @DeleteMapping("/tasks/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteAssignedTask(
            @PathVariable String id,
            Authentication auth
    ) {
        Task task = findAdminTask(id, auth.getName());
        taskRepository.delete(task);
    }

    // ---------------- TEAM ANALYTICS ----------------

    @GetMapping("/analytics/team")
    public AdminTeamAnalyticsDTO getTeamAnalytics(Authentication auth) {

        List<Task> assignedTasks = taskRepository.findAll()
                .stream()
                .filter(task -> auth.getName().equals(task.getCreatedBy()))
                .toList();

        Map<String, List<Task>> tasksByUser = assignedTasks.stream()
                .collect(Collectors.groupingBy(Task::getUserId));

        long total = assignedTasks.size();
        long pending = countByStatus(assignedTasks, TaskStatus.TODO);
        long inProgress = countByStatus(assignedTasks, TaskStatus.IN_PROGRESS);
        long review = countByStatus(assignedTasks, TaskStatus.REVIEW);
        long completed = countByStatus(assignedTasks, TaskStatus.DONE);

        List<AdminTeamAnalyticsDTO.UserProgress> userProgress =
                userRepository.findAll()
                        .stream()
                        .filter(user -> "USER".equals(user.getRole()))
                        .map(user -> {

                            List<Task> userTasks = tasksByUser.getOrDefault(
                                    user.getId(), List.of()
                            );

                            long userTotal = userTasks.size();
                            long userPending = countByStatus(userTasks, TaskStatus.TODO);
                            long userInProgress = countByStatus(userTasks, TaskStatus.IN_PROGRESS);
                            long userReview = countByStatus(userTasks, TaskStatus.REVIEW);
                            long userCompleted = countByStatus(userTasks, TaskStatus.DONE);

                            double percentage = userTotal == 0
                                    ? 0.0
                                    : (userCompleted * 100.0) / userTotal;

                            return new AdminTeamAnalyticsDTO.UserProgress(
                                    user.getId(),
                                    user.getName(),
                                    user.getEmail(),
                                    userTotal,
                                    userPending,
                                    userInProgress,
                                    userReview,
                                    userCompleted,
                                    Math.round(percentage * 100.0) / 100.0
                            );
                        })
                        .toList();

        return new AdminTeamAnalyticsDTO(
                total,
                pending,
                inProgress,
                review,
                completed,
                userProgress
        );
    }

    // ---------------- HELPERS ----------------

    private Task findAdminTask(String id, String adminId) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Task not found"
                ));

        if (task.getCreatedBy() == null
                || !adminId.equals(task.getCreatedBy())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You can only manage tasks assigned by you"
            );
        }

        return task;
    }

    private User getRegularUser(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User not found"
                ));

        if (!"USER".equals(user.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Tasks can only be assigned to regular users"
            );
        }

        return user;
    }

    private long countByStatus(List<Task> tasks, TaskStatus status) {
        return tasks.stream()
                .filter(task -> task.getStatus() == status)
                .count();
    }

    private UserResponseDTO toDTO(User user) {
        return new UserResponseDTO(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole(),
                user.getCreatedAt()
        );
    }

    private AdminTaskResponseDTO toTaskDTO(Task task, User user) {
        return new AdminTaskResponseDTO(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getStatus(),
                task.getPriority(),
                task.getUserId(),
                user != null ? user.getName() : "Unknown User",
                user != null ? user.getEmail() : "",
                task.getCreatedBy(),
                task.getCreatedAt()
        );
    }
}
