package com.kanban.ai_planner.controller;

import com.kanban.ai_planner.dto.TaskRequestDTO;
import com.kanban.ai_planner.dto.TaskResponseDTO;
import com.kanban.ai_planner.model.TaskStatus;
import com.kanban.ai_planner.service.TaskService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Validated
@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService service;

    @PostMapping
    public ResponseEntity<TaskResponseDTO> create(Authentication auth, @Valid @RequestBody TaskRequestDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(auth.getName(), dto));
    }

    @GetMapping
    public List<TaskResponseDTO> getAll(Authentication auth, @RequestParam(required = false) TaskStatus status) {
        return service.getAll(auth.getName(), status);
    }

    @GetMapping("/{id}")
    public TaskResponseDTO getById(Authentication auth, @PathVariable String id) {
        return service.getById(auth.getName(), id);
    }

    @PutMapping("/{id}")
    public TaskResponseDTO update(Authentication auth, @PathVariable String id,
                                  @Valid @RequestBody TaskRequestDTO dto) {
        return service.update(auth.getName(), id, dto);
    }

    @PatchMapping("/{id}/status")
    public TaskResponseDTO updateStatus(Authentication auth, @PathVariable String id,
                                        @RequestParam TaskStatus status) {
        return service.updateStatus(auth.getName(), id, status);
    }

    @PatchMapping("/{id}/time")
    public TaskResponseDTO addTime(Authentication auth, @PathVariable String id,
                                   @RequestParam @Min(-600) @Max(600) int minutes) {
        return service.addTime(auth.getName(), id, minutes);
    }

    @PatchMapping("/{id}/subtasks/{subTaskId}/toggle")
    public TaskResponseDTO toggleSubTask(Authentication auth, @PathVariable String id,
                                         @PathVariable String subTaskId) {
        return service.toggleSubTask(auth.getName(), id, subTaskId);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(Authentication auth, @PathVariable String id) {
        service.delete(auth.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
