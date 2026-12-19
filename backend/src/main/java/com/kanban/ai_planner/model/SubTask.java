package com.kanban.ai_planner.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class SubTask {
    private String id;
    private String title;
    private boolean completed;
}
