package com.kanban.ai_planner.service;

import com.kanban.ai_planner.dto.TaskRequestDTO;
import com.kanban.ai_planner.dto.TaskResponseDTO;
import com.kanban.ai_planner.model.TaskStatus;

import java.util.List;

public interface TaskService {
    TaskResponseDTO create(String userId, TaskRequestDTO dto);
    List<TaskResponseDTO> createMany(String userId, List<TaskRequestDTO> dtos);
    List<TaskResponseDTO> getAll(String userId, TaskStatus status);
    TaskResponseDTO getById(String userId, String id);
    TaskResponseDTO update(String userId, String id, TaskRequestDTO dto);
    TaskResponseDTO updateStatus(String userId, String id, TaskStatus status);
    TaskResponseDTO addTime(String userId, String id, int minutes);
    TaskResponseDTO toggleSubTask(String userId, String id, String subTaskId);
    void delete(String userId, String id);
}
