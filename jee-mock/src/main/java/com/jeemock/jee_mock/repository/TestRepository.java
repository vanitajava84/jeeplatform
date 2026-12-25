
package com.jeemock.jee_mock.repository;

import com.jeemock.jee_mock.entity.Test;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface TestRepository extends JpaRepository<Test, Long> {

    Optional<Test> findByTitle(String title);
}
