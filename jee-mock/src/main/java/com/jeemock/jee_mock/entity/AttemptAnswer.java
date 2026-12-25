package com.jeemock.jee_mock.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "attempt_answers")
public class AttemptAnswer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "attempt_id", nullable = false)
    private Attempt attempt;

    @ManyToOne
    @JoinColumn(name = "question_id", nullable = false)
    private Question question;

    @ManyToOne
    @JoinColumn(name = "selected_option_id")
    private Option selectedOption;

    public AttemptAnswer() {
    }

    public AttemptAnswer(
            Attempt attempt,
            Question question,
            Option selectedOption) {

        this.attempt = attempt;
        this.question = question;
        this.selectedOption = selectedOption;
    }

    public Long getId() {
        return id;
    }

    public Attempt getAttempt() {
        return attempt;
    }

    public Question getQuestion() {
        return question;
    }

    public Option getSelectedOption() {
        return selectedOption;
    }
    public void setSelectedOption(Option selectedOption) {
        this.selectedOption = selectedOption;
    }
}
