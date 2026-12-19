package com.kanban.ai_planner.service;

import com.kanban.ai_planner.dto.TaskRequestDTO;
import com.kanban.ai_planner.dto.TaskResponseDTO;
import com.kanban.ai_planner.exception.ResourceNotFoundException;
import com.kanban.ai_planner.model.Priority;
import com.kanban.ai_planner.model.Task;
import com.kanban.ai_planner.model.TaskStatus;
import com.kanban.ai_planner.repository.TaskRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TaskServiceImplTest {

    private static final String USER = "user-1";

    @Mock TaskRepository repository;
    @Mock AiSummaryService aiSummaryService;
    @InjectMocks TaskServiceImpl service;

    @Test
    void create_setsDefaultStatusAndPriority() {
        when(repository.save(any(Task.class))).thenAnswer(inv -> inv.getArgument(0));

        TaskResponseDTO res = service.create(USER, new TaskRequestDTO("Write tests", null, null, null, null));

        assertEquals(TaskStatus.TODO, res.status());
        assertEquals(Priority.MEDIUM, res.priority());
        verify(aiSummaryService, never()).generateSummary(any());
    }

    @Test
    void getById_throwsWhenTaskBelongsToSomeoneElse() {
        when(repository.findByIdAndUserId("t1", USER)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> service.getById(USER, "t1"));
    }

    @Test
    void updateStatus_toDone_setsCompletedAtAndTriggersSummary() {
        Task task = new Task();
        task.setId("t1");
        task.setUserId(USER);
        task.setStatus(TaskStatus.REVIEW);
        when(repository.findByIdAndUserId("t1", USER)).thenReturn(Optional.of(task));
        when(repository.save(any(Task.class))).thenAnswer(inv -> inv.getArgument(0));

        TaskResponseDTO res = service.updateStatus(USER, "t1", TaskStatus.DONE);

        assertEquals(TaskStatus.DONE, res.status());
        assertNotNull(res.completedAt());
        verify(aiSummaryService).generateSummary("t1");
    }

    @Test
    void updateStatus_awayFromDone_clearsCompletedAt() {
        Task task = new Task();
        task.setId("t1");
        task.setUserId(USER);
        task.setStatus(TaskStatus.DONE);
        task.setCompletedAt(java.time.LocalDateTime.now());
        when(repository.findByIdAndUserId("t1", USER)).thenReturn(Optional.of(task));
        when(repository.save(any(Task.class))).thenAnswer(inv -> inv.getArgument(0));

        TaskResponseDTO res = service.updateStatus(USER, "t1", TaskStatus.IN_PROGRESS);

        assertNull(res.completedAt());
        verify(aiSummaryService, never()).generateSummary(any());
    }

    @Test
    void addTime_neverGoesBelowZero() {
        Task task = new Task();
        task.setId("t1");
        task.setTimeSpent(10);
        when(repository.findByIdAndUserId("t1", USER)).thenReturn(Optional.of(task));
        when(repository.save(any(Task.class))).thenAnswer(inv -> inv.getArgument(0));

        assertEquals(0, service.addTime(USER, "t1", -50).timeSpent());
    }
}
