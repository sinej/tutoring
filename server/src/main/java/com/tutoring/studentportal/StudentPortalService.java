package com.tutoring.studentportal;

import com.tutoring.auth.dto.AuthDtos.StudentSummary;
import com.tutoring.common.BadRequestException;
import com.tutoring.common.NotFoundException;
import com.tutoring.problem.Problem;
import com.tutoring.problem.ProblemRepository;
import com.tutoring.student.Student;
import com.tutoring.student.StudentRepository;
import com.tutoring.studentportal.dto.StudentPortalDtos.MyAssignmentDetail;
import com.tutoring.studentportal.dto.StudentPortalDtos.MyAssignmentSummary;
import com.tutoring.studentportal.dto.StudentPortalDtos.MyProblemView;
import com.tutoring.worksheet.AnswerResult;
import com.tutoring.worksheet.Assignment;
import com.tutoring.worksheet.AssignmentRepository;
import com.tutoring.worksheet.Worksheet;
import com.tutoring.worksheet.WorksheetRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;

@Service
@Transactional
public class StudentPortalService {

    private final StudentRepository studentRepository;
    private final AssignmentRepository assignmentRepository;
    private final WorksheetRepository worksheetRepository;
    private final ProblemRepository problemRepository;

    public StudentPortalService(
            StudentRepository studentRepository,
            AssignmentRepository assignmentRepository,
            WorksheetRepository worksheetRepository,
            ProblemRepository problemRepository) {
        this.studentRepository = studentRepository;
        this.assignmentRepository = assignmentRepository;
        this.worksheetRepository = worksheetRepository;
        this.problemRepository = problemRepository;
    }

    @Transactional(readOnly = true)
    public StudentSummary me(Long studentId) {
        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new NotFoundException("학생을 찾을 수 없습니다."));
        return StudentSummary.from(student);
    }

    @Transactional(readOnly = true)
    public List<MyAssignmentSummary> myAssignments(Long studentId) {
        return assignmentRepository.findAllByStudentIdOrderByAssignedAtDesc(studentId).stream()
                .map(assignment -> {
                    Worksheet worksheet =
                            worksheetRepository.findById(assignment.getWorksheetId()).orElse(null);
                    Integer correctCount = assignment.getGradedAt() == null
                            ? null
                            : (int) assignment.getResults().values().stream()
                                    .filter(AnswerResult::isCorrect)
                                    .count();
                    return new MyAssignmentSummary(
                            assignment.getId(),
                            worksheet != null ? worksheet.getTitle() : "삭제된 학습지",
                            worksheet != null ? worksheet.getProblemIds().size() : 0,
                            assignment.getAssignedAt(),
                            assignment.getGradedAt(),
                            correctCount);
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public MyAssignmentDetail myAssignment(Long studentId, Long assignmentId) {
        Assignment assignment = getOwned(studentId, assignmentId);
        Worksheet worksheet = worksheetRepository.findById(assignment.getWorksheetId())
                .orElseThrow(() -> new NotFoundException("학습지를 찾을 수 없습니다."));
        return toDetail(assignment, worksheet);
    }

    /** 답안 제출 → 자동 채점 (공백 무시, 대소문자 무시 문자열 비교). */
    public MyAssignmentDetail submit(Long studentId, Long assignmentId, Map<Long, String> answers) {
        Assignment assignment = getOwned(studentId, assignmentId);
        if (assignment.getGradedAt() != null) {
            throw new BadRequestException("이미 제출(채점)된 학습지입니다.");
        }
        Worksheet worksheet = worksheetRepository.findById(assignment.getWorksheetId())
                .orElseThrow(() -> new NotFoundException("학습지를 찾을 수 없습니다."));
        if (!answers.keySet().equals(new HashSet<>(worksheet.getProblemIds()))) {
            throw new BadRequestException("모든 문제에 대한 답안이 필요합니다.");
        }

        Map<Long, Problem> problems = new HashMap<>();
        problemRepository.findAllById(worksheet.getProblemIds())
                .forEach(p -> problems.put(p.getId(), p));

        Map<Long, AnswerResult> graded = new HashMap<>();
        answers.forEach((problemId, submitted) -> {
            Problem problem = problems.get(problemId);
            boolean correct = problem != null && matches(problem.getAnswer(), submitted);
            graded.put(problemId, new AnswerResult(correct, submitted));
        });
        assignment.gradeSubmission(graded);
        return toDetail(assignment, worksheet);
    }

    private boolean matches(String expected, String submitted) {
        if (submitted == null) return false;
        return normalize(expected).equalsIgnoreCase(normalize(submitted));
    }

    private String normalize(String value) {
        return value.replaceAll("\\s+", "");
    }

    private MyAssignmentDetail toDetail(Assignment assignment, Worksheet worksheet) {
        Map<Long, Problem> problems = new HashMap<>();
        problemRepository.findAllById(worksheet.getProblemIds())
                .forEach(p -> problems.put(p.getId(), p));
        boolean graded = assignment.getGradedAt() != null;

        List<MyProblemView> views = worksheet.getProblemIds().stream()
                .map(problems::get)
                .filter(p -> p != null)
                .map(p -> {
                    AnswerResult result = graded ? assignment.getResults().get(p.getId()) : null;
                    return new MyProblemView(
                            p.getId(),
                            p.getUnit(),
                            p.getDifficulty(),
                            p.getContent(),
                            result != null ? result.getAnswer() : null,
                            result != null ? result.isCorrect() : null);
                })
                .toList();

        return new MyAssignmentDetail(
                assignment.getId(),
                worksheet.getTitle(),
                assignment.getAssignedAt(),
                assignment.getGradedAt(),
                views);
    }

    private Assignment getOwned(Long studentId, Long assignmentId) {
        return assignmentRepository.findByIdAndStudentId(assignmentId, studentId)
                .orElseThrow(() -> new NotFoundException("출제 기록을 찾을 수 없습니다."));
    }
}
