
        package com.jeemock.jee_mock.service;

import com.jeemock.jee_mock.dto.AttemptHistory;
import com.jeemock.jee_mock.dto.AttemptResult;
import com.jeemock.jee_mock.entity.Attempt;
import com.jeemock.jee_mock.entity.AttemptAnswer;
import com.jeemock.jee_mock.entity.Test;
import com.jeemock.jee_mock.repository.AttemptAnswerRepository;
import com.jeemock.jee_mock.repository.AttemptRepository;
import com.jeemock.jee_mock.repository.TestRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class AttemptService {

    private final AttemptRepository attemptRepository;
    private final TestRepository testRepository;
    private final AttemptAnswerRepository attemptAnswerRepository;

    public AttemptService(
            AttemptRepository attemptRepository,
            TestRepository testRepository,
            AttemptAnswerRepository attemptAnswerRepository) {

        this.attemptRepository = attemptRepository;
        this.testRepository = testRepository;
        this.attemptAnswerRepository = attemptAnswerRepository;
    }


    public Attempt startAttempt(Long testId) {
        Attempt activeAttempt = attemptRepository
                .findFirstBySubmittedAtIsNullOrderByStartedAtDesc()
                .orElse(null);

        if (activeAttempt != null) {
            LocalDateTime expiryTime =
                    activeAttempt.getStartedAt().plusMinutes(
                            activeAttempt.getTest().getDurationMinutes()
                    );

            if (LocalDateTime.now().isBefore(expiryTime)) {
                throw new RuntimeException(
                        "Another test attempt is already in progress"
                );
            }

            activeAttempt.setSubmittedAt(expiryTime);
            attemptRepository.save(activeAttempt);
        }

        Test test = testRepository.findById(testId)
                .orElseThrow(() -> new RuntimeException("Test not found"));

        Attempt attempt = new Attempt(test, LocalDateTime.now());
        return attemptRepository.save(attempt);
    }
    public Attempt submitAttempt(Long attemptId) {

        Attempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() ->
                        new RuntimeException("Attempt not found")
                );

        if (attempt.getSubmittedAt() != null) {
            throw new RuntimeException(
                    "Attempt has already been submitted"
            );
        }

        LocalDateTime expiryTime =
                attempt.getStartedAt()
                        .plusMinutes(
                                attempt.getTest().getDurationMinutes()
                        );

        if (LocalDateTime.now().isAfter(expiryTime)) {

            attempt.setSubmittedAt(expiryTime);

        } else {

            attempt.setSubmittedAt(LocalDateTime.now());
        }

        return attemptRepository.save(attempt);
    }

    public int calculateScore(Long attemptId) {
        List<AttemptAnswer> answers =
                attemptAnswerRepository.findByAttemptId(attemptId);

        int score = 0;

        for (AttemptAnswer answer : answers) {
            if (answer.getSelectedOption() != null) {
                if (answer.getSelectedOption().isCorrect()) {
                    score += 4;
                } else {
                    score -= 1;
                }
            }
        }

        return score;
    }
    public AttemptResult getResult(Long attemptId) {

        Attempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() ->
                        new RuntimeException("Attempt not found")
                );
        if (attempt.getSubmittedAt() == null) {
            throw new RuntimeException(
                    "Attempt has not been submitted yet"
            );}

        List<AttemptAnswer> answers =
                attemptAnswerRepository.findByAttemptId(attemptId);

        int totalQuestions =
                attempt.getTest().getQuestions().size();

        int correct = 0;
        int wrong = 0;

        for (AttemptAnswer answer : answers) {

            if (answer.getSelectedOption() != null
                    && answer.getSelectedOption().isCorrect()) {

                correct++;

            } else {

                wrong++;
            }
        }

        int unanswered =
                totalQuestions - answers.size();

        int score = (correct * 4) - wrong;

        return new AttemptResult(
                attemptId,
                totalQuestions,
                correct,
                wrong,
                unanswered,
                score
        );
    }
    public Attempt getActiveAttempt() {

        Attempt attempt = attemptRepository
                .findFirstBySubmittedAtIsNullOrderByStartedAtDesc()
                .orElse(null);

        if (attempt == null) {
            return null;
        }

        LocalDateTime expiryTime =
                attempt.getStartedAt()
                        .plusMinutes(
                                attempt.getTest().getDurationMinutes()
                        );

        if (LocalDateTime.now().isAfter(expiryTime)) {

            attempt.setSubmittedAt(LocalDateTime.now());

            attemptRepository.save(attempt);

            return null;
        }

        return attempt;
    }
    public List<AttemptHistory> getAllAttempts() {

        List<Attempt> attempts = attemptRepository.findAll();

        List<AttemptHistory> history = new ArrayList<>();

        for (Attempt attempt : attempts) {

            int score = 0;

            if (attempt.getSubmittedAt() != null) {
                score = calculateScore(attempt.getId());
            }

            int totalQuestions =
                    attempt.getTest().getQuestions().size();

            history.add(
                    new AttemptHistory(
                            attempt.getId(),
                            attempt.getTest().getTitle(),
                            attempt.getStartedAt(),
                            attempt.getSubmittedAt(),
                            score,
                            totalQuestions
                    )
            );
        }

        return history;
    }

}

