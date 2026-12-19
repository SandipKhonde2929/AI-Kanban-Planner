
package com.kanban.ai_planner.model;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@Document(collection = "tasks")
@CompoundIndex(name = "user_status_idx", def = "{'userId': 1, 'status': 1}")
public class Task {

    @Id
    private String id;

    private String title;
    private String description;

    private TaskStatus status = TaskStatus.TODO;
    private Priority priority = Priority.MEDIUM;

    private List<SubTask> subTasks = new ArrayList<>();

    private int timeSpent;
    private String summary;

    private String userId;       // Assigned user ID
    private String createdBy;    // Admin ID who created the task

    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime completedAt;
}
