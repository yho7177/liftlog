package com.liftlog.user.domain;

import com.liftlog.global.entity.BaseTimeEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@Entity
@Table(name = "users")
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class User extends BaseTimeEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String passwordHash;

    @Column(nullable = false, length = 50)
    private String nickname;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 2)
    private Unit unit;

    /** 주간 목표 운동 횟수. 목표가 없으면 null. */
    private Integer weeklyWorkoutGoal;

    private User(String email, String passwordHash, String nickname) {
        this.email = email;
        this.passwordHash = passwordHash;
        this.nickname = nickname;
        this.unit = Unit.KG;
    }

    public static User create(String email, String passwordHash, String nickname) {
        return new User(email, passwordHash, nickname);
    }

    public void updateProfile(String nickname, Unit unit) {
        if (nickname != null) {
            this.nickname = nickname;
        }
        if (unit != null) {
            this.unit = unit;
        }
    }

    public void setWeeklyWorkoutGoal(int targetCount) {
        this.weeklyWorkoutGoal = targetCount;
    }

    public void clearWeeklyWorkoutGoal() {
        this.weeklyWorkoutGoal = null;
    }
}
