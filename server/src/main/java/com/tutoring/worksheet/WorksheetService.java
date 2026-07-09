package com.tutoring.worksheet;

import com.tutoring.common.BadRequestException;
import com.tutoring.common.NotFoundException;
import com.tutoring.problem.ProblemRepository;
import com.tutoring.student.StudentRepository;
import com.tutoring.worksheet.dto.WorksheetDtos.AssignmentResponse;
import com.tutoring.worksheet.dto.WorksheetDtos.WorksheetRequest;
import com.tutoring.worksheet.dto.WorksheetDtos.WorksheetResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
@Transactional
public class WorksheetService {

    private final WorksheetRepository worksheetRepository;
    private final AssignmentRepository assignmentRepository;
    private final ProblemRepository problemRepository;
    private final StudentRepository studentRepository;

    public WorksheetService(
            WorksheetRepository worksheetRepository,
            AssignmentRepository assignmentRepository,
            ProblemRepository problemRepository,
            StudentRepository studentRepository) {
        this.worksheetRepository = worksheetRepository;
        this.assignmentRepository = assignmentRepository;
        this.problemRepository = problemRepository;
        this.studentRepository = studentRepository;
    }

    @Transactional(readOnly = true)
    public List<WorksheetResponse> list(Long teacherId) {
        return worksheetRepository.findAllByTeacherIdOrderByCreatedAtAsc(teacherId).stream()
                .map(WorksheetResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public WorksheetResponse get(Long teacherId, Long id) {
        return WorksheetResponse.from(getOwned(teacherId, id));
    }

    public WorksheetResponse create(Long teacherId, WorksheetRequest request) {
        List<Long> problemIds = request.problemIds();
        if (new HashSet<>(problemIds).size() != problemIds.size()) {
            throw new BadRequestException("중복된 문제가 있습니다.");
        }
        // 모든 문제가 본인 소유인지 확인
        if (problemRepository.countByTeacherIdAndIdIn(teacherId, problemIds) != problemIds.size()) {
            throw new BadRequestException("존재하지 않는 문제가 포함되어 있습니다.");
        }
        Worksheet worksheet = worksheetRepository.save(
                new Worksheet(teacherId, request.title().trim(), problemIds));
        return WorksheetResponse.from(worksheet);
    }

    public void delete(Long teacherId, Long id) {
        // 출제 기록은 DB의 on delete cascade로 함께 삭제된다.
        worksheetRepository.delete(getOwned(teacherId, id));
    }

    /** 학습지를 여러 학생에게 출제한다. 이미 출제된 학생은 건너뛴다. */
    public List<AssignmentResponse> assign(Long teacherId, Long worksheetId, List<Long> studentIds) {
        Worksheet worksheet = getOwned(teacherId, worksheetId);

        Set<Long> ownedStudentIds = new HashSet<>();
        studentRepository.findAllByTeacherIdAndIdIn(teacherId, studentIds)
                .forEach(s -> ownedStudentIds.add(s.getId()));
        if (ownedStudentIds.size() != new HashSet<>(studentIds).size()) {
            throw new BadRequestException("존재하지 않는 학생이 포함되어 있습니다.");
        }

        Set<Long> alreadyAssigned = new HashSet<>();
        assignmentRepository.findAllByWorksheetId(worksheet.getId())
                .forEach(a -> alreadyAssigned.add(a.getStudentId()));

        List<Assignment> created = studentIds.stream()
                .distinct()
                .filter(sid -> !alreadyAssigned.contains(sid))
                .map(sid -> new Assignment(worksheet.getId(), sid))
                .toList();
        return assignmentRepository.saveAll(created).stream()
                .map(AssignmentResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AssignmentResponse> listAssignments(Long teacherId) {
        return assignmentRepository.findAllByTeacherId(teacherId).stream()
                .map(AssignmentResponse::from)
                .toList();
    }

    public void unassign(Long teacherId, Long assignmentId) {
        assignmentRepository.delete(getOwnedAssignment(teacherId, assignmentId));
    }

    /** 채점: 학습지의 모든 문제에 대한 결과가 있어야 한다. */
    public AssignmentResponse grade(Long teacherId, Long assignmentId, Map<Long, Boolean> results) {
        Assignment assignment = getOwnedAssignment(teacherId, assignmentId);
        Worksheet worksheet = worksheetRepository.findById(assignment.getWorksheetId())
                .orElseThrow(() -> new NotFoundException("학습지를 찾을 수 없습니다."));

        if (!results.keySet().equals(new HashSet<>(worksheet.getProblemIds()))) {
            throw new BadRequestException("학습지의 모든 문제에 대한 채점 결과가 필요합니다.");
        }
        assignment.gradeManually(results);
        return AssignmentResponse.from(assignment);
    }

    private Worksheet getOwned(Long teacherId, Long id) {
        return worksheetRepository.findByIdAndTeacherId(id, teacherId)
                .orElseThrow(() -> new NotFoundException("학습지를 찾을 수 없습니다."));
    }

    private Assignment getOwnedAssignment(Long teacherId, Long id) {
        return assignmentRepository.findByIdAndTeacherId(id, teacherId)
                .orElseThrow(() -> new NotFoundException("출제 기록을 찾을 수 없습니다."));
    }
}
