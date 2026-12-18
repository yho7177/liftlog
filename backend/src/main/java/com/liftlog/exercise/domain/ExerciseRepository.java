package com.liftlog.exercise.domain;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ExerciseRepository extends JpaRepository<Exercise, Long> {

    /** 기본 종목과 사용자의 종목 중 조건에 맞는 것을 부위, 이름 순으로 조회. keyword는 LIKE 패턴(이스케이프 완료). */
    @Query("""
            select e from Exercise e
            where (e.owner is null or e.owner.id = :userId)
              and (:bodyPart is null or e.bodyPart = :bodyPart)
              and lower(e.name) like :keywordPattern escape '\\'
            order by e.bodyPart, e.name
            """)
    List<Exercise> searchAccessible(@Param("userId") Long userId,
                                    @Param("bodyPart") BodyPart bodyPart,
                                    @Param("keywordPattern") String keywordPattern);

    @Query("""
            select count(e) > 0 from Exercise e
            where (e.owner is null or e.owner.id = :userId) and lower(e.name) = lower(:name)
            """)
    boolean existsAccessibleByName(@Param("userId") Long userId, @Param("name") String name);
}
