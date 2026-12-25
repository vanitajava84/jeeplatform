package com.jeemock.jee_mock.service;

import com.jeemock.jee_mock.entity.Chapter;
import com.jeemock.jee_mock.entity.Topic;
import com.jeemock.jee_mock.repository.ChapterRepository;
import com.jeemock.jee_mock.repository.TopicRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TopicService {

    private final TopicRepository topicRepository;
    private final ChapterRepository chapterRepository;

    public TopicService(
            TopicRepository topicRepository,
            ChapterRepository chapterRepository) {

        this.topicRepository = topicRepository;
        this.chapterRepository = chapterRepository;
    }

    public Topic saveTopic(String name, Long chapterId) {

        Chapter chapter = chapterRepository.findById(chapterId)
                .orElseThrow(() ->
                        new RuntimeException("Chapter not found")
                );

        Topic topic = new Topic(name, chapter);

        return topicRepository.save(topic);
    }

    public List<Topic> getAllTopics() {
        return topicRepository.findAll();
    }
}
