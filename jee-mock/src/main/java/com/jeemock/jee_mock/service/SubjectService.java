package com.jeemock.jee_mock.service;

import com.jeemock.jee_mock.entity.Subject;
import com.jeemock.jee_mock.repository.SubjectRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class SubjectService {

    private final SubjectRepository subjectRepository;

    public SubjectService(SubjectRepository subjectRepository) {
        this.subjectRepository = subjectRepository;
    }

    public Subject saveSubject(String name) {
        Subject subject = new Subject(name);
        return subjectRepository.save(subject);
    }

    public List<Subject> getAllSubjects() {
        return subjectRepository.findAll();
    }
    public Optional<Subject> getSubjectById(Long id) {
        return subjectRepository.findById(id);
    }
}
