
package com.jeemock.jee_mock.controller;

import com.jeemock.jee_mock.entity.Question;
import com.jeemock.jee_mock.entity.Test;
import com.jeemock.jee_mock.repository.TestRepository;
import com.jeemock.jee_mock.service.OptionService;
import com.jeemock.jee_mock.service.QuestionService;
import com.jeemock.jee_mock.service.TestService;

import org.apache.commons.csv.CSVFormat;
import org.apache.commons.csv.CSVParser;
import org.apache.commons.csv.CSVRecord;

import org.springframework.http.MediaType;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.Map;
import java.util.Set;

@RestController
@RequestMapping("/bulk-import")
public class BulkImportController {

    private final TestRepository testRepository;
    private final TestService testService;
    private final QuestionService questionService;
    private final OptionService optionService;

    public BulkImportController(
            TestRepository testRepository,
            TestService testService,
            QuestionService questionService,
            OptionService optionService) {

        this.testRepository = testRepository;
        this.testService = testService;
        this.questionService = questionService;
        this.optionService = optionService;
    }

    @PostMapping(
            value = "/csv",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    @Transactional
    public Map<String, Object> importCsv(
            @RequestParam("file") MultipartFile file) throws IOException {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select a CSV file.");
        }

        CSVFormat format = CSVFormat.DEFAULT.builder()
                .setHeader()
                .setSkipHeaderRecord(true)
                .get();

        try (CSVParser parser = CSVParser.parse(
                file.getInputStream(),
                StandardCharsets.UTF_8,
                format)) {

            Set<String> requiredHeaders = Set.of(
                    "Test Title",
                    "Duration Minutes",
                    "Question Text",
                    "Topic ID",
                    "Option A",
                    "Option B",
                    "Option C",
                    "Option D",
                    "Correct Option",
                    "Explanation"
            );

            if (!parser.getHeaderMap().keySet().containsAll(requiredHeaders)) {
                throw new IllegalArgumentException(
                        "CSV headers do not match the required spreadsheet columns."
                );
            }

            // Subject ID is optional to preserve older Physics CSV files.
            boolean hasSubjectIdColumn =
                    parser.getHeaderMap().containsKey("Subject ID");

            Test test = null;
            String testTitle = null;
            Integer durationMinutes = null;

            Long csvSubjectId = null;
            boolean subjectIdChecked = false;

            int importedQuestions = 0;
            int skippedQuestions = 0;

            for (CSVRecord row : parser) {

                String rowTitle = row.get("Test Title").trim();
                String questionText = row.get("Question Text").trim();

                // Ignore completely blank rows at the end of the CSV.
                if (rowTitle.isEmpty() && questionText.isEmpty()) {
                    continue;
                }

                if (rowTitle.isEmpty() || questionText.isEmpty()) {
                    throw new IllegalArgumentException(
                            "Test Title and Question Text cannot be empty. CSV row: "
                                    + row.getRecordNumber()
                    );
                }

                // Read optional Subject ID.
                Long rowSubjectId = null;

                if (hasSubjectIdColumn) {
                    String subjectValue = row.get("Subject ID").trim();

                    if (!subjectValue.isEmpty()) {
                        rowSubjectId = Long.parseLong(subjectValue);

                        if (rowSubjectId <= 0) {
                            throw new IllegalArgumentException(
                                    "Subject ID must be greater than zero. CSV row: "
                                            + row.getRecordNumber()
                            );
                        }
                    }
                }

                if (!subjectIdChecked) {
                    csvSubjectId = rowSubjectId;
                    subjectIdChecked = true;
                } else if (!java.util.Objects.equals(csvSubjectId, rowSubjectId)) {
                    throw new IllegalArgumentException(
                            "All CSV rows must have the same Subject ID."
                    );
                }

                int rowDuration = Integer.parseInt(
                        row.get("Duration Minutes").trim()
                );

                if (rowDuration <= 0) {
                    throw new IllegalArgumentException(
                            "Duration Minutes must be greater than zero."
                    );
                }

                if (test == null) {

                    testTitle = rowTitle;
                    durationMinutes = rowDuration;

                    var existingTest = testRepository.findByTitle(testTitle);

                    if (existingTest.isPresent()) {

                        test = existingTest.get();

                        // Prevent importing a test under the wrong subject.
                        if (csvSubjectId != null
                                && test.getSubject() != null
                                && !csvSubjectId.equals(test.getSubject().getId())) {

                            throw new IllegalArgumentException(
                                    "This test title already belongs to another subject: "
                                            + testTitle
                            );
                        }

                    } else {

                        if (csvSubjectId != null) {
                            test = testService.createTest(
                                    testTitle,
                                    durationMinutes,
                                    csvSubjectId
                            );
                        } else {
                            test = testService.createTest(
                                    testTitle,
                                    durationMinutes
                            );
                        }
                    }

                    if (!durationMinutes.equals(test.getDurationMinutes())) {
                        throw new IllegalArgumentException(
                                "The existing test has a different duration: "
                                        + testTitle
                        );
                    }

                } else if (!testTitle.equals(rowTitle)
                        || !durationMinutes.equals(rowDuration)) {

                    throw new IllegalArgumentException(
                            "All CSV rows must have the same test title and duration."
                    );
                }

                boolean alreadyExists = test.getQuestions().stream()
                        .anyMatch(question ->
                                questionText.equals(question.getQuestionText())
                        );

                if (alreadyExists) {
                    skippedQuestions++;
                    continue;
                }

                Long topicId = Long.parseLong(
                        row.get("Topic ID").trim()
                );

                String correctOption = row.get("Correct Option")
                        .trim()
                        .toUpperCase();

                if (!Set.of("A", "B", "C", "D").contains(correctOption)) {
                    throw new IllegalArgumentException(
                            "Correct Option must be A, B, C, or D. CSV row: "
                                    + row.getRecordNumber()
                    );
                }

                String[] optionTexts = {
                        row.get("Option A").trim(),
                        row.get("Option B").trim(),
                        row.get("Option C").trim(),
                        row.get("Option D").trim()
                };

                for (String optionText : optionTexts) {
                    if (optionText.isEmpty()) {
                        throw new IllegalArgumentException(
                                "All four options are required. CSV row: "
                                        + row.getRecordNumber()
                        );
                    }
                }

                Question question = questionService.saveQuestion(
                        questionText,
                        topicId,
                        row.get("Explanation").trim(),
                        Arrays.asList(optionTexts),
                        correctOption.charAt(0) - 'A'
                );

                questionService.updateQuestion(
                        question.getId(),
                        questionText,
                        row.get("Explanation").trim()
                );



                testService.addQuestionToTest(
                        test.getId(),
                        question.getId()
                );

                importedQuestions++;
            }

            if (test == null) {
                throw new IllegalArgumentException(
                        "The CSV file contains no question rows."
                );
            }

            return Map.of(
                    "message", "CSV import completed.",
                    "testTitle", testTitle,
                    "importedQuestions", importedQuestions,
                    "skippedQuestions", skippedQuestions
            );
        }
    }
}
