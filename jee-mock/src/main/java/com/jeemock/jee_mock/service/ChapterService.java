package com.jeemock.jee_mock.service;

import com.jeemock.jee_mock.entity.Chapter;
import com.jeemock.jee_mock.entity.Subject;
import com.jeemock.jee_mock.repository.ChapterRepository;
import com.jeemock.jee_mock.repository.SubjectRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ChapterService {

    private final ChapterRepository chapterRepository;
    private final SubjectRepository subjectRepository;

    public ChapterService(
            ChapterRepository chapterRepository,
            SubjectRepository subjectRepository) {

        this.chapterRepository = chapterRepository;
        this.subjectRepository = subjectRepository;
    }

    public Chapter saveChapter(String name, Long subjectId) {

        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() ->
                        new RuntimeException("Subject not found")
                );

        Chapter chapter = new Chapter(name, subject);

        return chapterRepository.save(chapter);
    }

    public List<Chapter> getAllChapters() {
        return chapterRepository.findAll();
    }
}
