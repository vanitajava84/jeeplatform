
package com.jeemock.jee_mock.service;

import com.jeemock.jee_mock.entity.Question;
import com.jeemock.jee_mock.entity.Subject;
import com.jeemock.jee_mock.entity.Test;
import com.jeemock.jee_mock.repository.QuestionRepository;
import com.jeemock.jee_mock.repository.SubjectRepository;
import com.jeemock.jee_mock.repository.TestRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TestService {

    private final TestRepository testRepository;
    private final QuestionRepository questionRepository;
    private final SubjectRepository subjectRepository;

    public TestService(
            TestRepository testRepository,
            QuestionRepository questionRepository,
            SubjectRepository subjectRepository) {

        this.testRepository = testRepository;
        this.questionRepository = questionRepository;
        this.subjectRepository = subjectRepository;
    }

    public Test createTest(String title, Integer durationMinutes) {
        Test test = new Test(title, durationMinutes);
        return testRepository.save(test);
    }

    public Test createTest(
            String title,
            Integer durationMinutes,
            Long subjectId) {

        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() ->
                        new RuntimeException("Subject not found")
                );

        Test test = new Test(title, durationMinutes);
        test.setSubject(subject);

        return testRepository.save(test);
    }

    public List<Test> getAllTests() {
        return testRepository.findAll();
    }

    public Test addQuestionToTest(Long testId, Long questionId) {

        Test test = testRepository.findById(testId)
                .orElseThrow(() ->
                        new RuntimeException("Test not found")
                );

        Question question = questionRepository.findById(questionId)
                .orElseThrow(() ->
                        new RuntimeException("Question not found")
                );

        test.addQuestion(question);

        return testRepository.save(test);
    }
}
