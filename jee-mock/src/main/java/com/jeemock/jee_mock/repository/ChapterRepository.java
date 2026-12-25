package com.jeemock.jee_mock.repository;

import com.jeemock.jee_mock.entity.Chapter;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ChapterRepository extends JpaRepository<Chapter, Long> {
}
