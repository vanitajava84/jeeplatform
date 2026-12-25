package com.jeemock.jee_mock.controller;

import com.jeemock.jee_mock.entity.AttemptAnswer;
import com.jeemock.jee_mock.service.AttemptAnswerService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/attempt-answers")
@CrossOrigin(origins = "http://localhost:5173")
public class AttemptAnswerController {

    private final AttemptAnswerService attemptAnswerService;

    public AttemptAnswerController(
            AttemptAnswerService attemptAnswerService) {

        this.attemptAnswerService = attemptAnswerService;
    }

    @PostMapping
    public AttemptAnswer saveAnswer(
            @RequestBody AnswerRequest request) {

        return attemptAnswerService.saveAnswer(
                request.getAttemptId(),
                request.getQuestionId(),
                request.getOptionId()
        );
    }
    @GetMapping("/{attemptId}")
    public List<AttemptAnswer> getAnswers(
            @PathVariable Long attemptId) {

        return attemptAnswerService.getAnswers(attemptId);
    }

    public static class AnswerRequest {

        private Long attemptId;
        private Long questionId;
        private Long optionId;

        public Long getAttemptId() {
            return attemptId;
        }

        public Long getQuestionId() {
            return questionId;
        }

        public Long getOptionId() {
            return optionId;
        }

        public void setAttemptId(Long attemptId) {
            this.attemptId = attemptId;
        }

        public void setQuestionId(Long questionId) {
            this.questionId = questionId;
        }

        public void setOptionId(Long optionId) {
            this.optionId = optionId;
        }
    }
}
