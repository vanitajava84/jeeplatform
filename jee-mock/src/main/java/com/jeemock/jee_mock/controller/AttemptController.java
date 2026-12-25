package com.jeemock.jee_mock.controller;

import com.jeemock.jee_mock.dto.AttemptHistory;
import com.jeemock.jee_mock.dto.AttemptResult;
import com.jeemock.jee_mock.entity.Attempt;
import com.jeemock.jee_mock.service.AttemptService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/attempts")
@CrossOrigin(origins = "http://localhost:5173")
public class AttemptController {

    private final AttemptService attemptService;

    public AttemptController(AttemptService attemptService) {
        this.attemptService = attemptService;
    }

    @PostMapping("/start/{testId}")
    public ResponseEntity<?> startAttempt(@PathVariable Long testId) {
        try {
            return ResponseEntity.ok(attemptService.startAttempt(testId));
        } catch (RuntimeException e) {
            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }
    @PostMapping("/submit/{attemptId}")
    public Attempt submitAttempt(@PathVariable Long attemptId) {
        return attemptService.submitAttempt(attemptId);
    }

    @GetMapping("/{attemptId}/score")
    public int getScore(@PathVariable Long attemptId) {
        return attemptService.calculateScore(attemptId);
    }

    @GetMapping("/{attemptId}/result")
    public AttemptResult getResult(@PathVariable Long attemptId) {
        return attemptService.getResult(attemptId);
    }

    @GetMapping("/active")
    public Attempt getActiveAttempt() {
        return attemptService.getActiveAttempt();
    }

    @GetMapping
    public List<AttemptHistory> getAllAttempts() {
        return attemptService.getAllAttempts();
    }
}