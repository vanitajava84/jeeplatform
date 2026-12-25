package com.jeemock.jee_mock.repository;

import com.jeemock.jee_mock.entity.Topic;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TopicRepository extends JpaRepository<Topic, Long> {
}
