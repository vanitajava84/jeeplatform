
package com.jeemock.jee_mock.repository;

import com.jeemock.jee_mock.entity.Question;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface QuestionRepository extends JpaRepository<Question, Long> {

    @Query("SELECT DISTINCT q FROM Question q " +
            "JOIN FETCH q.options " +
            "WHERE q.topic.chapter.id = :chapterId")
    List<Question> findQuestionsByChapterId(
            @Param("chapterId") Long chapterId
    );
}
