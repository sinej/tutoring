package com.tutoring.auth;

import com.tutoring.auth.TokenService.RefreshClaims;
import com.tutoring.auth.dto.AuthDtos.LoginRequest;
import com.tutoring.auth.dto.AuthDtos.SignupRequest;
import com.tutoring.auth.dto.AuthDtos.StudentLoginRequest;
import com.tutoring.auth.dto.AuthDtos.StudentSummary;
import com.tutoring.auth.dto.AuthDtos.StudentTokenResponse;
import com.tutoring.auth.dto.AuthDtos.TeacherResponse;
import com.tutoring.auth.dto.AuthDtos.TokenResponse;
import com.tutoring.common.DuplicateEmailException;
import com.tutoring.student.Student;
import com.tutoring.student.StudentRepository;
import com.tutoring.teacher.Teacher;
import com.tutoring.teacher.TeacherRepository;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AuthService {

    private final TeacherRepository teacherRepository;
    private final StudentRepository studentRepository;
    private final PasswordEncoder passwordEncoder;
    private final TokenService tokenService;

    public AuthService(
            TeacherRepository teacherRepository,
            StudentRepository studentRepository,
            PasswordEncoder passwordEncoder,
            TokenService tokenService) {
        this.teacherRepository = teacherRepository;
        this.studentRepository = studentRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenService = tokenService;
    }

    public TokenResponse signup(SignupRequest request) {
        if (teacherRepository.existsByEmail(request.email())) {
            throw new DuplicateEmailException();
        }
        Teacher teacher = teacherRepository.save(new Teacher(
                request.email(),
                passwordEncoder.encode(request.password()),
                request.name()));
        return issueTokens(teacher);
    }

    @Transactional(readOnly = true)
    public TokenResponse login(LoginRequest request) {
        Teacher teacher = teacherRepository.findByEmail(request.email())
                .orElseThrow(() -> new BadCredentialsException("이메일 또는 비밀번호가 올바르지 않습니다."));
        if (!passwordEncoder.matches(request.password(), teacher.getPasswordHash())) {
            throw new BadCredentialsException("이메일 또는 비밀번호가 올바르지 않습니다.");
        }
        return issueTokens(teacher);
    }

    @Transactional(readOnly = true)
    public StudentTokenResponse studentLogin(StudentLoginRequest request) {
        Student student = studentRepository.findByUsername(request.username())
                .orElseThrow(() -> new BadCredentialsException("아이디 또는 비밀번호가 올바르지 않습니다."));
        if (student.getPasswordHash() == null
                || !passwordEncoder.matches(request.password(), student.getPasswordHash())) {
            throw new BadCredentialsException("아이디 또는 비밀번호가 올바르지 않습니다.");
        }
        return issueStudentTokens(student);
    }

    /** role(teacher/student)에 따라 알맞은 토큰 응답을 발급한다. */
    @Transactional(readOnly = true)
    public Object refresh(String refreshToken) {
        RefreshClaims claims = tokenService.validateRefreshToken(refreshToken);
        if (TokenService.ROLE_STUDENT.equals(claims.role())) {
            Student student = studentRepository.findById(claims.id())
                    .orElseThrow(() -> new BadCredentialsException("존재하지 않는 사용자입니다."));
            return issueStudentTokens(student);
        }
        Teacher teacher = teacherRepository.findById(claims.id())
                .orElseThrow(() -> new BadCredentialsException("존재하지 않는 사용자입니다."));
        return issueTokens(teacher);
    }

    @Transactional(readOnly = true)
    public TeacherResponse me(Long teacherId) {
        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new BadCredentialsException("존재하지 않는 사용자입니다."));
        return TeacherResponse.from(teacher);
    }

    private TokenResponse issueTokens(Teacher teacher) {
        return new TokenResponse(
                tokenService.createAccessToken(teacher),
                tokenService.createRefreshToken(teacher),
                tokenService.accessTtlSeconds(),
                TeacherResponse.from(teacher));
    }

    private StudentTokenResponse issueStudentTokens(Student student) {
        return new StudentTokenResponse(
                tokenService.createAccessToken(student),
                tokenService.createRefreshToken(student),
                tokenService.accessTtlSeconds(),
                StudentSummary.from(student));
    }
}
