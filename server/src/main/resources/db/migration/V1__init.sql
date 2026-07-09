-- 초기 스키마: 선생님이 학생/문제/학습지를 관리하고, 출제(assignment) 단위로 채점한다.

create table teachers (
    id            bigint generated always as identity primary key,
    email         text not null unique,
    password_hash text not null,
    name          text not null,
    created_at    timestamptz not null default now()
);

create table students (
    id         bigint generated always as identity primary key,
    teacher_id bigint not null references teachers (id) on delete cascade,
    name       text not null,
    grade      varchar(4) not null, -- '초1' ~ '고3'
    school     text,
    phone      text,
    memo       text,
    created_at timestamptz not null default now()
);

create table problems (
    id         bigint generated always as identity primary key,
    teacher_id bigint not null references teachers (id) on delete cascade,
    grade      varchar(4) not null,
    unit       text not null,
    difficulty varchar(4) not null check (difficulty in ('하', '중하', '중', '상', '최상')),
    content    text not null,
    answer     text not null,
    created_at timestamptz not null default now()
);

create table worksheets (
    id         bigint generated always as identity primary key,
    teacher_id bigint not null references teachers (id) on delete cascade,
    title      text not null,
    created_at timestamptz not null default now()
);

create table worksheet_problems (
    worksheet_id bigint not null references worksheets (id) on delete cascade,
    problem_id   bigint not null references problems (id) on delete cascade,
    position     int not null,
    primary key (worksheet_id, problem_id)
);

create table assignments (
    id           bigint generated always as identity primary key,
    worksheet_id bigint not null references worksheets (id) on delete cascade,
    student_id   bigint not null references students (id) on delete cascade,
    assigned_at  timestamptz not null default now(),
    graded_at    timestamptz,
    unique (worksheet_id, student_id) -- 같은 학습지를 같은 학생에게 중복 출제 방지
);

create table assignment_results (
    assignment_id bigint not null references assignments (id) on delete cascade,
    problem_id    bigint not null references problems (id) on delete cascade,
    is_correct    boolean not null,
    primary key (assignment_id, problem_id)
);

create index idx_students_teacher on students (teacher_id);
create index idx_problems_teacher_grade on problems (teacher_id, grade);
create index idx_worksheets_teacher on worksheets (teacher_id);
create index idx_assignments_student on assignments (student_id);
create index idx_assignments_worksheet on assignments (worksheet_id);
