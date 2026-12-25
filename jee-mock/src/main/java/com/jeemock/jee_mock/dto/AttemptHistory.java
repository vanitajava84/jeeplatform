
package com.jeemock.jee_mock.dto;

import java.time.LocalDateTime;

public class AttemptHistory {

    private Long attemptId;
    private String testTitle;
    private LocalDateTime startedAt;
    private LocalDateTime submittedAt;
    private int score;
    private int totalQuestions;

    public AttemptHistory(
            Long attemptId,
            String testTitle,
            LocalDateTime startedAt,
            LocalDateTime submittedAt,
            int score,
            int totalQuestions) {

        this.attemptId = attemptId;
        this.testTitle = testTitle;
        this.startedAt = startedAt;
        this.submittedAt = submittedAt;
        this.score = score;
        this.totalQuestions = totalQuestions;
    }

    public Long getAttemptId() {
        return attemptId;
    }

    public String getTestTitle() {
        return testTitle;
    }

    public LocalDateTime getStartedAt() {
        return startedAt;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }

    public int getScore() {
        return score;
    }

    public int getTotalQuestions() {
        return totalQuestions;
    }
}