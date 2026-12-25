
package com.jeemock.jee_mock.controller;

import com.jeemock.jee_mock.entity.Test;
import com.jeemock.jee_mock.service.TestService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/tests")
@CrossOrigin(origins = "http://localhost:5173")
public class TestController {

    private final TestService testService;

    public TestController(TestService testService) {
        this.testService = testService;
    }

    @PostMapping
    public Test createTest(@RequestBody TestRequest request) {

        if (request.getSubjectId() == null) {
            return testService.createTest(
                    request.getTitle(),
                    request.getDurationMinutes()
            );
        }

        return testService.createTest(
                request.getTitle(),
                request.getDurationMinutes(),
                request.getSubjectId()
        );
    }

    @GetMapping
    public List<Test> getAllTests() {
        return testService.getAllTests();
    }

    @PostMapping("/{testId}/questions/{questionId}")
    public Test addQuestionToTest(
            @PathVariable Long testId,
            @PathVariable Long questionId) {

        return testService.addQuestionToTest(testId, questionId);
    }

    public static class TestRequest {

        private String title;
        private Integer durationMinutes;
        private Long subjectId;

        public String getTitle() {
            return title;
        }

        public Integer getDurationMinutes() {
            return durationMinutes;
        }

        public Long getSubjectId() {
            return subjectId;
        }

        public void setTitle(String title) {
            this.title = title;
        }

        public void setDurationMinutes(Integer durationMinutes) {
            this.durationMinutes = durationMinutes;
        }

        public void setSubjectId(Long subjectId) {
            this.subjectId = subjectId;
        }
    }
}
