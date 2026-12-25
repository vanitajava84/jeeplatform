package com.jeemock.jee_mock.dto;

import java.util.List;

public class PracticeQuestion {

    private Long id;
    private String questionText;
    private List<PracticeOptionDto> options;

    public PracticeQuestion(Long id, String questionText,
                               List<PracticeOptionDto> options) {
        this.id = id;
        this.questionText = questionText;
        this.options = options;
    }

    public Long getId() {
        return id;
    }

    public String getQuestionText() {
        return questionText;
    }

    public List<PracticeOptionDto> getOptions() {
        return options;
    }

    public static class PracticeOptionDto {

        private Long id;
        private String optionText;

        public PracticeOptionDto(Long id, String optionText) {
            this.id = id;
            this.optionText = optionText;
        }

        public Long getId() {
            return id;
        }

        public String getOptionText() {
            return optionText;
        }
    }
}