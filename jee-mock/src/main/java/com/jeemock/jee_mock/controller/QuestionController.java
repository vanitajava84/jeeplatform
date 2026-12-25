
package com.jeemock.jee_mock.controller;

import com.jeemock.jee_mock.entity.Question;
import com.jeemock.jee_mock.service.QuestionService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/questions")
public class QuestionController {

    private final QuestionService questionService;

    public QuestionController(QuestionService questionService) {
        this.questionService = questionService;
    }

    @PostMapping
    public Question createQuestion(@RequestBody QuestionRequest request) {
        return questionService.saveQuestion(
                request.getQuestionText(),
                request.getTopicId(),
                request.getExplanation(),
                request.getOptionTexts(),
                request.getCorrectOptionIndex()
        );
    }

    @GetMapping
    public List<Question> getAllQuestions() {
        return questionService.getAllQuestions();
    }

    @GetMapping("/{id}")
    public Question getQuestionById(@PathVariable Long id) {
        return questionService.getQuestionById(id)
                .orElseThrow(() ->
                        new RuntimeException("Question not found")
                );
    }

    @PutMapping("/{id}")
    public Question updateQuestion(
            @PathVariable Long id,
            @RequestBody QuestionRequest request) {

        return questionService.updateQuestion(
                id,
                request.getQuestionText(),
                request.getExplanation()
        );
    }

    public static class QuestionRequest {

        private String questionText;
        private Long topicId;
        private String explanation;
        private List<String> optionTexts;
        private int correctOptionIndex;

        public String getQuestionText() {
            return questionText;
        }

        public void setQuestionText(String questionText) {
            this.questionText = questionText;
        }

        public Long getTopicId() {
            return topicId;
        }

        public void setTopicId(Long topicId) {
            this.topicId = topicId;
        }

        public String getExplanation() {
            return explanation;
        }

        public void setExplanation(String explanation) {
            this.explanation = explanation;
        }

        public List<String> getOptionTexts() {
            return optionTexts;
        }

        public void setOptionTexts(List<String> optionTexts) {
            this.optionTexts = optionTexts;
        }

        public int getCorrectOptionIndex() {
            return correctOptionIndex;
        }

        public void setCorrectOptionIndex(int correctOptionIndex) {
            this.correctOptionIndex = correctOptionIndex;
        }
    }
}
