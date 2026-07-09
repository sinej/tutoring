-- 학생용 앱 로그인 계정 (선생님이 발급) + 학생 제출 답안 저장

alter table students
    add column username text unique,
    add column password_hash text;

-- 학생이 제출한 답안 원문. 선생님 수동 채점이면 null.
alter table assignment_results
    add column answer text;
