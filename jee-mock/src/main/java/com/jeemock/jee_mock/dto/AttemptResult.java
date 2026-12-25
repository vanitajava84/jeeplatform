package com.jeemock.jee_mock.dto;

public class AttemptResult {

    private Long attemptId;
    private int totalQuestions;
    private int correctAnswers;
    private int wrongAnswers;
    private int unansweredQuestions;
    private int score;

    public AttemptResult(
            Long attemptId,
            int totalQuestions,
            int correctAnswers,
            int wrongAnswers,
            int unansweredQuestions,
            int score) {

        this.attemptId = attemptId;
        this.totalQuestions = totalQuestions;
        this.correctAnswers = correctAnswers;
        this.wrongAnswers = wrongAnswers;
        this.unansweredQuestions = unansweredQuestions;
        this.score = score;
    }

    public Long getAttemptId() {
        return attemptId;
    }

    public int getTotalQuestions() {
        return totalQuestions;
    }

    public int getCorrectAnswers() {
        return correctAnswers;
    }

    public int getWrongAnswers() {
        return wrongAnswers;
    }

    public int getUnansweredQuestions() {
        return unansweredQuestions;
    }

    public int getScore() {
        return score;
    }
}