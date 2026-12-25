
        package com.jeemock.jee_mock.service;

import com.jeemock.jee_mock.entity.Attempt;
import com.jeemock.jee_mock.entity.AttemptAnswer;
import com.jeemock.jee_mock.entity.Option;
import com.jeemock.jee_mock.entity.Question;
import com.jeemock.jee_mock.repository.AttemptAnswerRepository;
import com.jeemock.jee_mock.repository.AttemptRepository;
import com.jeemock.jee_mock.repository.OptionRepository;
import com.jeemock.jee_mock.repository.QuestionRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

        @Service
public class AttemptAnswerService {

    private final AttemptAnswerRepository attemptAnswerRepository;
    private final AttemptRepository attemptRepository;
    private final QuestionRepository questionRepository;
    private final OptionRepository optionRepository;

    public AttemptAnswerService(
            AttemptAnswerRepository attemptAnswerRepository,
            AttemptRepository attemptRepository,
            QuestionRepository questionRepository,
            OptionRepository optionRepository) {

        this.attemptAnswerRepository = attemptAnswerRepository;
        this.attemptRepository = attemptRepository;
        this.questionRepository = questionRepository;
        this.optionRepository = optionRepository;
    }

    public AttemptAnswer saveAnswer(
            Long attemptId,
            Long questionId,
            Long optionId) {

        Attempt attempt = attemptRepository.findById(attemptId)
                .orElseThrow(() ->
                        new RuntimeException("Attempt not found")
                );

        if (attempt.getSubmittedAt() != null) {
            throw new RuntimeException(
                    "Cannot answer a submitted attempt"
            );
        }
        LocalDateTime expiryTime =
                attempt.getStartedAt()
                        .plusMinutes(
                                attempt.getTest().getDurationMinutes()
                        );

        if (LocalDateTime.now().isAfter(expiryTime)) {

            attempt.setSubmittedAt(LocalDateTime.now());

            attemptRepository.save(attempt);

            throw new RuntimeException(
                    "Test time has expired"
            );
        }

        Question question = questionRepository.findById(questionId)
                .orElseThrow(() ->
                        new RuntimeException("Question not found")
                );

        if (!attempt.getTest().getQuestions().contains(question)) {
            throw new RuntimeException(
                    "Question does not belong to the test"
            );
        }

        Option option = optionRepository.findById(optionId)
                .orElseThrow(() ->
                        new RuntimeException("Option not found")
                );

        if (!option.getQuestion().getId().equals(questionId)) {
            throw new RuntimeException(
                    "Option does not belong to the question"
            );
        }

        AttemptAnswer answer =
                attemptAnswerRepository
                        .findByAttemptIdAndQuestionId(
                                attemptId,
                                questionId
                        )
                        .orElse(null);

        if (answer == null) {

            answer = new AttemptAnswer(
                    attempt,
                    question,
                    option
            );

        } else {

            answer.setSelectedOption(option);
        }

        return attemptAnswerRepository.save(answer);
    }
    public List<AttemptAnswer> getAnswers(Long attemptId) {

        return attemptAnswerRepository.findByAttemptId(attemptId);
    }
}

