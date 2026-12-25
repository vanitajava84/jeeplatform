package com.jeemock.jee_mock.controller;

import com.jeemock.jee_mock.entity.Topic;
import com.jeemock.jee_mock.service.TopicService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/topics")
public class TopicController {

    private final TopicService topicService;

    public TopicController(TopicService topicService) {
        this.topicService = topicService;
    }

    @PostMapping
    public Topic createTopic(@RequestBody TopicRequest request) {
        return topicService.saveTopic(
                request.getName(),
                request.getChapterId()
        );
    }

    @GetMapping
    public List<Topic> getAllTopics() {
        return topicService.getAllTopics();
    }

    public static class TopicRequest {

        private String name;
        private Long chapterId;

        public String getName() {
            return name;
        }

        public Long getChapterId() {
            return chapterId;
        }

        public void setName(String name) {
            this.name = name;
        }

        public void setChapterId(Long chapterId) {
            this.chapterId = chapterId;
        }
    }
}
