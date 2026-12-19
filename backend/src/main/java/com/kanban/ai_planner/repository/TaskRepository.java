package com.kanban.ai_planner.repository;

import com.kanban.ai_planner.model.Task;
import com.kanban.ai_planner.model.TaskStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface TaskRepository extends MongoRepository<Task, String> {
    List<Task> findByUserId(String userId);
    List<Task> findByUserIdAndStatus(String userId, TaskStatus status);
    Optional<Task> findByIdAndUserId(String id, String userId);
}
