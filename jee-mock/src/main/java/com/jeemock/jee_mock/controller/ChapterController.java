package com.jeemock.jee_mock.controller;

import com.jeemock.jee_mock.entity.Chapter;
import com.jeemock.jee_mock.service.ChapterService;
import org.springframework.web.bind.annotation.*;
import com.jeemock.jee_mock.dto.PracticeQuestion;
import com.jeemock.jee_mock.service.QuestionService;

import java.util.List;

@RestController
@RequestMapping("/chapters")
public class ChapterController {
    private final QuestionService questionService;
    private final ChapterService chapterService;

    public ChapterController(
            ChapterService chapterService,
            QuestionService questionService) {

        this.chapterService = chapterService;
        this.questionService = questionService;
    }
    @PostMapping
    public Chapter createChapter(@RequestBody ChapterRequest request) {
        return chapterService.saveChapter(
                request.getName(),
                request.getSubjectId()
        );
    }

    @GetMapping
    public List<Chapter> getAllChapters() {
        return chapterService.getAllChapters();
    }
    @GetMapping("/{chapterId}/questions")
    public List<PracticeQuestion> getQuestionsByChapter(
            @PathVariable Long chapterId) {

        return questionService.getPracticeQuestionsByChapter(chapterId);
    }

    public static class ChapterRequest {

        private String name;
        private Long subjectId;

        public String getName() {
            return name;
        }

        public Long getSubjectId() {
            return subjectId;
        }

        public void setName(String name) {
            this.name = name;
        }

        public void setSubjectId(Long subjectId) {
            this.subjectId = subjectId;
        }
    }
}
