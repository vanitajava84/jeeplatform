package com.jeemock.jee_mock.entity;

import jakarta.persistence.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "attempts")
public class Attempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "test_id", nullable = false)
    private Test test;

    private LocalDateTime startedAt;

    private LocalDateTime submittedAt;

    public Attempt() {
    }

    public Attempt(Test test, LocalDateTime startedAt) {
        this.test = test;
        this.startedAt = startedAt;
    }

    public Long getId() {
        return id;
    }

    public Test getTest() {
        return test;
    }

    public LocalDateTime getStartedAt() {
        return startedAt;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }

    public void setSubmittedAt(LocalDateTime submittedAt) {
        this.submittedAt = submittedAt;
    }
}