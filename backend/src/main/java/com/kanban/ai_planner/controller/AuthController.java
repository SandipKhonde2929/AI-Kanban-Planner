
package com.kanban.ai_planner.controller;

import com.kanban.ai_planner.dto.LoginRequest;
import com.kanban.ai_planner.dto.LoginResponse;
import com.kanban.ai_planner.dto.RegisterRequest;
import com.kanban.ai_planner.model.User;
import com.kanban.ai_planner.service.JwtService;
import com.kanban.ai_planner.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final UserService userService;
    private final JwtService jwtService;

    public AuthController(UserService userService, JwtService jwtService) {
        this.userService = userService;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<LoginResponse> register(
            @Valid @RequestBody RegisterRequest request) {

        User user = userService.register(request);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(toResponse(user));
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request) {

        User user = userService.authenticate(request);

        return ResponseEntity.ok(toResponse(user));
    }

    private LoginResponse toResponse(User user) {
        return new LoginResponse(
                jwtService.generateToken(user),
                user.getName(),
                user.getEmail(),
                user.getRole()
        );
    }
}
