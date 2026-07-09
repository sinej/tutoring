package com.tutoring.problem;

import com.tutoring.common.NotFoundException;
import com.tutoring.problem.dto.ProblemDtos.ProblemRequest;
import com.tutoring.problem.dto.ProblemDtos.ProblemResponse;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class ProblemService {

    private final ProblemRepository problemRepository;

    public ProblemService(ProblemRepository problemRepository) {
        this.problemRepository = problemRepository;
    }

    @Transactional(readOnly = true)
    public List<ProblemResponse> list(Long teacherId) {
        return problemRepository.findAllByTeacherIdOrderByCreatedAtAsc(teacherId).stream()
                .map(ProblemResponse::from)
                .toList();
    }

    public ProblemResponse create(Long teacherId, ProblemRequest request) {
        Problem problem = problemRepository.save(new Problem(
                teacherId,
                request.grade(),
                request.unit().trim(),
                request.difficulty(),
                request.content().trim(),
                request.answer().trim()));
        return ProblemResponse.from(problem);
    }

    public ProblemResponse update(Long teacherId, Long id, ProblemRequest request) {
        Problem problem = getOwned(teacherId, id);
        problem.update(
                request.grade(),
                request.unit().trim(),
                request.difficulty(),
                request.content().trim(),
                request.answer().trim());
        return ProblemResponse.from(problem);
    }

    public void delete(Long teacherId, Long id) {
        problemRepository.delete(getOwned(teacherId, id));
    }

    private Problem getOwned(Long teacherId, Long id) {
        return problemRepository.findByIdAndTeacherId(id, teacherId)
                .orElseThrow(() -> new NotFoundException("문제를 찾을 수 없습니다."));
    }
}
