
package com.kanban.ai_planner.controller;

import com.kanban.ai_planner.dto.AiBreakdownRequest;
import com.kanban.ai_planner.dto.TaskResponseDTO;
import com.kanban.ai_planner.service.AiPlannerService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiPlannerService plannerService;

    public AiController(AiPlannerService plannerService) {
        this.plannerService = plannerService;
    }

    @PostMapping("/breakdown")
    public ResponseEntity<List<TaskResponseDTO>> breakdown(
            Authentication auth,
            @Valid @RequestBody AiBreakdownRequest request) {

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(plannerService.breakdown(auth.getName(), request.goal()));
    }
}
