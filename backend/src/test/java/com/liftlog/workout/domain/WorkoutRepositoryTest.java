package com.liftlog.workout.domain;

import static org.assertj.core.api.Assertions.assertThat;

import com.liftlog.exercise.domain.Exercise;
import com.liftlog.exercise.domain.ExerciseRepository;
import com.liftlog.global.config.JpaAuditingConfig;
import com.liftlog.support.TestcontainersConfiguration;
import com.liftlog.user.domain.User;
import com.liftlog.user.domain.UserRepository;
import jakarta.persistence.EntityManager;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.boot.jdbc.test.autoconfigure.AutoConfigureTestDatabase;
import org.springframework.context.annotation.Import;

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)
@Import({TestcontainersConfiguration.class, JpaAuditingConfig.class})
class WorkoutRepositoryTest {

    @Autowired
    WorkoutRepository workoutRepository;

    @Autowired
    UserRepository userRepository;

    @Autowired
    ExerciseRepository exerciseRepository;

    @Autowired
    EntityManager em;

    User user;
    Exercise bench;
    Exercise squat;

    @BeforeEach
    void setUp() {
        user = userRepository.save(User.create("lifter@example.com", "hash", "lifter"));
        List<Exercise> seeded = exerciseRepository.findAll();
        bench = seeded.stream().filter(e -> e.getName().equals("벤치프레스")).findFirst().orElseThrow();
        squat = seeded.stream().filter(e -> e.getName().equals("스쿼트")).findFirst().orElseThrow();
    }

    @Test
    void 세션_종목_세트를_한번에_저장하고_조회한다() {
        Workout workout = Workout.create(user, LocalDate.of(2026, 12, 18), "상체", 60);
        workout.addExercise(bench, List.of(set("60", 10), set("62.5", 8)));
        workout.addExercise(squat, List.of(set("100", 5)));
        Long id = workoutRepository.save(workout).getId();
        em.flush();
        em.clear();

        Workout found = workoutRepository.findById(id).orElseThrow();

        assertThat(found.getExercises()).extracting(WorkoutExercise::getOrderNo).containsExactly(1, 2);
        assertThat(found.getExercises().get(0).getSets()).extracting(WorkoutSet::getSetNo).containsExactly(1, 2);
        assertThat(found.totalVolume()).isEqualByComparingTo("1600");
        assertThat(found.getCreatedAt()).isNotNull();
        assertThat(found.getUpdatedAt()).isNotNull();
    }

    @Test
    void 종목을_교체하면_기존_종목과_세트가_삭제된다() {
        Workout workout = Workout.create(user, LocalDate.of(2026, 12, 18), null, null);
        workout.addExercise(bench, List.of(set("60", 10)));
        workout.addExercise(squat, List.of(set("100", 5)));
        Long id = workoutRepository.save(workout).getId();
        em.flush();
        em.clear();

        Workout found = workoutRepository.findById(id).orElseThrow();
        found.clearExercises();
        found.addExercise(squat, List.of(set("110", 3), set("110", 3)));
        em.flush();
        em.clear();

        Workout updated = workoutRepository.findById(id).orElseThrow();
        assertThat(updated.getExercises()).hasSize(1);
        assertThat(updated.getExercises().get(0).getExercise().getId()).isEqualTo(squat.getId());
        assertThat(updated.getExercises().get(0).getSets()).hasSize(2);
        Long setCount = em.createQuery("select count(s) from WorkoutSet s", Long.class).getSingleResult();
        assertThat(setCount).isEqualTo(2);
    }

    private static SetSpec set(String weightKg, int reps) {
        return new SetSpec(new BigDecimal(weightKg), reps);
    }
}
