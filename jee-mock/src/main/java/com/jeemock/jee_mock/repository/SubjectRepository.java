package com.jeemock.jee_mock.repository;

import com.jeemock.jee_mock.entity.Subject;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SubjectRepository extends JpaRepository<Subject, Long> {
}