package com.liftlog.exercise.domain;

import com.liftlog.global.entity.BaseCreatedEntity;
import com.liftlog.user.domain.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

/**
 * 운동 종목. owner가 null이면 모든 사용자가 쓰는 기본 종목, 아니면 사용자 정의 종목.
 */
@Getter
@Entity
@Table(name = "exercises")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Exercise extends BaseCreatedEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private BodyPart bodyPart;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id")
    private User owner;

    private Exercise(String name, BodyPart bodyPart, User owner) {
        this.name = name;
        this.bodyPart = bodyPart;
        this.owner = owner;
    }

    public static Exercise custom(String name, BodyPart bodyPart, User owner) {
        return new Exercise(name, bodyPart, owner);
    }

    public boolean isCustom() {
        return owner != null;
    }

    public boolean isAccessibleBy(Long userId) {
        return owner == null || owner.getId().equals(userId);
    }
}
