package com.tutoring.worksheet;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

/** 문제 하나의 채점 결과. 학생이 앱에서 제출한 경우 answer에 답안 원문이 남는다. */
@Embeddable
public class AnswerResult {

    @Column(name = "is_correct", nullable = false)
    private boolean correct;

    @Column(name = "answer")
    private String answer;

    protected AnswerResult() {
    }

    public AnswerResult(boolean correct, String answer) {
        this.correct = correct;
        this.answer = answer;
    }

    public boolean isCorrect() {
        return correct;
    }

    public String getAnswer() {
        return answer;
    }
}
