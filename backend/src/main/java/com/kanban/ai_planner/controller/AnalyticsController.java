package com.kanban.ai_planner.controller;

import com.kanban.ai_planner.dto.AnalyticsResponse;
import com.kanban.ai_planner.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping
    public AnalyticsResponse get(Authentication auth) {
        return analyticsService.getAnalytics(auth.getName());
    }
}
