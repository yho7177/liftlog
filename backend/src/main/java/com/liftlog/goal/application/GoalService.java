package com.liftlog.goal.application;

import com.liftlog.exercise.application.ExerciseService;
import com.liftlog.exercise.domain.Exercise;
import com.liftlog.goal.application.GoalModels.GoalOverview;
import com.liftlog.goal.application.GoalModels.WeeklyGoal;
import com.liftlog.goal.domain.ExerciseGoal;
import com.liftlog.goal.domain.ExerciseGoalRepository;
import com.liftlog.stats.application.StatsQueryRepository;
import com.liftlog.user.application.UserService;
import java.math.BigDecimal;
import java.time.Clock;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class GoalService {

    private final ExerciseGoalRepository exerciseGoalRepository;
    private final GoalQueryRepository goalQueryRepository;
    private final StatsQueryRepository statsQueryRepository;
    private final ExerciseService exerciseService;
    private final UserService userService;
    private final Clock clock;
    private final ZoneId zone;

    public GoalService(ExerciseGoalRepository exerciseGoalRepository, GoalQueryRepository goalQueryRepository,
                       StatsQueryRepository statsQueryRepository, ExerciseService exerciseService,
                       UserService userService, Clock clock, @Value("${app.zone}") ZoneId zone) {
        this.exerciseGoalRepository = exerciseGoalRepository;
        this.goalQueryRepository = goalQueryRepository;
        this.statsQueryRepository = statsQueryRepository;
        this.exerciseService = exerciseService;
        this.userService = userService;
        this.clock = clock;
        this.zone = zone;
    }

    public GoalOverview overview(Long userId) {
        LocalDate today = LocalDate.now(clock.withZone(zone));
        return new GoalOverview(weeklyGoal(userId, today), goalQueryRepository.exerciseGoals(userId, today));
    }

    @Transactional
    public void setWeekly(Long userId, int targetCount) {
        userService.getUser(userId).setWeeklyWorkoutGoal(targetCount);
    }

    @Transactional
    public void clearWeekly(Long userId) {
        userService.getUser(userId).clearWeeklyWorkoutGoal();
    }

    /** 종목 목표가 있으면 목표 중량을 바꾸고 없으면 새로 만든다. */
    @Transactional
    public void setExerciseGoal(Long userId, Long exerciseId, BigDecimal targetWeightKg) {
        Exercise exercise = exerciseService.getAccessible(userId, exerciseId);
        exerciseGoalRepository.findByUserIdAndExerciseId(userId, exerciseId).ifPresentOrElse(
                goal -> goal.changeTarget(targetWeightKg),
                () -> exerciseGoalRepository.save(
                        ExerciseGoal.create(userService.getUser(userId), exercise, targetWeightKg)));
    }

    /** 목표가 없어도 성공으로 처리한다(멱등). */
    @Transactional
    public void deleteExerciseGoal(Long userId, Long exerciseId) {
        exerciseGoalRepository.findByUserIdAndExerciseId(userId, exerciseId)
                .ifPresent(exerciseGoalRepository::delete);
    }

    private WeeklyGoal weeklyGoal(Long userId, LocalDate today) {
        Integer target = userService.getUser(userId).getWeeklyWorkoutGoal();
        if (target == null) {
            return null;
        }
        LocalDate weekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        return new WeeklyGoal(target, statsQueryRepository.countWorkouts(userId, weekStart, today), weekStart);
    }
}
