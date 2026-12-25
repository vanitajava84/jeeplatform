
package com.jeemock.jee_mock.service;

import com.jeemock.jee_mock.entity.Question;
import com.jeemock.jee_mock.entity.Option;
import com.jeemock.jee_mock.entity.Topic;
import com.jeemock.jee_mock.repository.QuestionRepository;
import com.jeemock.jee_mock.repository.TopicRepository;
import com.jeemock.jee_mock.dto.PracticeQuestion;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class QuestionService {

    private final QuestionRepository questionRepository;
    private final TopicRepository topicRepository;

    public QuestionService(
            QuestionRepository questionRepository,
            TopicRepository topicRepository) {

        this.questionRepository = questionRepository;
        this.topicRepository = topicRepository;
    }

    // Save a question along with its four options
    public Question saveQuestion(
            String questionText,
            Long topicId,
            String explanation,
            List<String> optionTexts,
            int correctOptionIndex) {

        Topic topic = topicRepository.findById(topicId)
                .orElseThrow(() ->
                        new RuntimeException("Topic not found")
                );

        if (optionTexts == null || optionTexts.size() != 4) {
            throw new RuntimeException("Exactly four options are required");
        }

        if (correctOptionIndex < 0 || correctOptionIndex >= 4) {
            throw new RuntimeException("Invalid correct option");
        }

        Question question = new Question(questionText, topic);
        question.setExplanation(explanation);

        for (int i = 0; i < optionTexts.size(); i++) {

            Option option = new Option(
                    optionTexts.get(i),
                    i == correctOptionIndex,
                    question
            );

            question.addOption(option);
        }

        return questionRepository.save(question);
    }

    // Get all questions
    public List<Question> getAllQuestions() {
        return questionRepository.findAll();
    }

    // Get question by ID
    public Optional<Question> getQuestionById(Long id) {
        return questionRepository.findById(id);
    }

    // Delete question
    public void deleteQuestion(Long id) {
        questionRepository.deleteById(id);
    }

    // Update question text and explanation
    public Question updateQuestion(
            Long id,
            String questionText,
            String explanation) {

        Question question = questionRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Question not found")
                );

        question.setQuestionText(questionText);
        question.setExplanation(explanation);

        return questionRepository.save(question);
    }

    // Get practice questions by chapter without exposing correct answers
    public List<PracticeQuestion> getPracticeQuestionsByChapter(Long chapterId) {

        return questionRepository.findQuestionsByChapterId(chapterId)
                .stream()
                .map(question -> new PracticeQuestion(
                        question.getId(),
                        question.getQuestionText(),
                        question.getOptions().stream()
                                .map(option -> new PracticeQuestion.PracticeOptionDto(
                                        option.getId(),
                                        option.getOptionText()
                                ))
                                .collect(Collectors.toList())
                ))
                .collect(Collectors.toList());
    }
}
