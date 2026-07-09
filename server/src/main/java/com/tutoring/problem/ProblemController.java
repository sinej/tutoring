package com.tutoring.problem;

import com.tutoring.problem.dto.ProblemDtos.ProblemRequest;
import com.tutoring.problem.dto.ProblemDtos.ProblemResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/problems")
public class ProblemController {

    private final ProblemService problemService;

    public ProblemController(ProblemService problemService) {
        this.problemService = problemService;
    }

    @GetMapping
    public List<ProblemResponse> list(@AuthenticationPrincipal Jwt jwt) {
        return problemService.list(teacherId(jwt));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProblemResponse create(
            @AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody ProblemRequest request) {
        return problemService.create(teacherId(jwt), request);
    }

    @PutMapping("/{id}")
    public ProblemResponse update(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody ProblemRequest request) {
        return problemService.update(teacherId(jwt), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        problemService.delete(teacherId(jwt), id);
    }

    private Long teacherId(Jwt jwt) {
        return Long.parseLong(jwt.getSubject());
    }
}
