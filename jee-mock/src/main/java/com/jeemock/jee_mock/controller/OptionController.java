package com.jeemock.jee_mock.controller;

import com.jeemock.jee_mock.entity.Option;
import com.jeemock.jee_mock.service.OptionService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/options")
public class OptionController {

    private final OptionService optionService;

    public OptionController(OptionService optionService) {
        this.optionService = optionService;
    }

    @PostMapping
    public Option createOption(@RequestBody OptionRequest request) {

        return optionService.saveOption(
                request.getOptionText(),
                request.isCorrect(),
                request.getQuestionId()
        );
    }

    @GetMapping
    public List<Option> getAllOptions() {
        return optionService.getAllOptions();
    }

    public static class OptionRequest {

        private String optionText;
        private boolean correct;
        private Long questionId;

        public String getOptionText() {
            return optionText;
        }

        public boolean isCorrect() {
            return correct;
        }

        public Long getQuestionId() {
            return questionId;
        }

        public void setOptionText(String optionText) {
            this.optionText = optionText;
        }

        public void setCorrect(boolean correct) {
            this.correct = correct;
        }

        public void setQuestionId(Long questionId) {
            this.questionId = questionId;
        }
    }
}