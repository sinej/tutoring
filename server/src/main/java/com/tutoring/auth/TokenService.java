package com.tutoring.auth;

import com.tutoring.student.Student;
import com.tutoring.teacher.Teacher;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.time.Duration;
import java.time.Instant;

@Service
public class TokenService {

    public static final String ROLE_TEACHER = "teacher";
    public static final String ROLE_STUDENT = "student";

    /** 리프레시 토큰에서 복원한 주체 정보. */
    public record RefreshClaims(Long id, String role) {
    }

    private final JwtEncoder encoder;
    private final JwtProperties properties;
    // 리프레시 토큰 검증용 디코더. 전역 JwtDecoder 빈은 type=access를 요구하므로 별도로 둔다.
    private final NimbusJwtDecoder refreshDecoder;

    public TokenService(JwtEncoder encoder, JwtProperties properties, SecretKey jwtSecretKey) {
        this.encoder = encoder;
        this.properties = properties;
        this.refreshDecoder = NimbusJwtDecoder.withSecretKey(jwtSecretKey)
                .macAlgorithm(MacAlgorithm.HS256)
                .build();
    }

    public String createAccessToken(Teacher teacher) {
        return create(teacher.getId(), ROLE_TEACHER, "access", properties.accessTtl());
    }

    public String createRefreshToken(Teacher teacher) {
        return create(teacher.getId(), ROLE_TEACHER, "refresh", properties.refreshTtl());
    }

    public String createAccessToken(Student student) {
        return create(student.getId(), ROLE_STUDENT, "access", properties.accessTtl());
    }

    public String createRefreshToken(Student student) {
        return create(student.getId(), ROLE_STUDENT, "refresh", properties.refreshTtl());
    }

    public long accessTtlSeconds() {
        return properties.accessTtl().toSeconds();
    }

    /** 리프레시 토큰을 검증하고 주체(id, role)를 돌려준다. 유효하지 않으면 인증 예외. */
    public RefreshClaims validateRefreshToken(String refreshToken) {
        Jwt jwt;
        try {
            jwt = refreshDecoder.decode(refreshToken);
        } catch (JwtException e) {
            throw new BadCredentialsException("유효하지 않은 리프레시 토큰입니다.");
        }
        if (!"refresh".equals(jwt.getClaimAsString("type"))) {
            throw new BadCredentialsException("리프레시 토큰이 아닙니다.");
        }
        String role = jwt.getClaimAsString("role");
        return new RefreshClaims(
                Long.parseLong(jwt.getSubject()),
                role != null ? role : ROLE_TEACHER); // role 도입 전 발급분은 teacher로 간주
    }

    private String create(Long subjectId, String role, String type, Duration ttl) {
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("tutoring")
                .subject(String.valueOf(subjectId))
                .issuedAt(now)
                .expiresAt(now.plus(ttl))
                .claim("type", type)
                .claim("role", role)
                .build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return encoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
    }
}
