package com.jeemock.jee_mock.service;

import com.jeemock.jee_mock.entity.Option;
import com.jeemock.jee_mock.entity.Question;
import com.jeemock.jee_mock.repository.OptionRepository;
import com.jeemock.jee_mock.repository.QuestionRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class OptionService {

    private final OptionRepository optionRepository;
    private final QuestionRepository questionRepository;

    public OptionService(
            OptionRepository optionRepository,
            QuestionRepository questionRepository) {

        this.optionRepository = optionRepository;
        this.questionRepository = questionRepository;
    }

    public Option saveOption(
            String optionText,
            boolean correct,
            Long questionId) {

        Question question = questionRepository.findById(questionId)
                .orElseThrow(() ->
                        new RuntimeException("Question not found")
                );

        Option option = new Option(
                optionText,
                correct,
                question
        );

        return optionRepository.save(option);
    }

    public List<Option> getAllOptions() {
        return optionRepository.findAll();
    }
}