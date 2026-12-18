package com.liftlog.stats.api;

import static com.liftlog.support.AuthSupport.bearer;
import static com.liftlog.support.AuthSupport.signupAndGetAccessToken;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.liftlog.support.IntegrationTest;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

@IntegrationTest
class StatsApiTest {

    @Autowired
    MockMvc mockMvc;

    String token;
    long bench;
    long squat;
    long running;

    @BeforeEach
    void setUp() throws Exception {
        token = signupAndGetAccessToken(mockMvc);
        bench = exerciseId("벤치프레스");
        squat = exerciseId("스쿼트");
        running = exerciseId("러닝");
    }

    @Test
    void 기간_요약은_횟수_볼륨_연속일_최근_PR을_계산한다() throws Exception {
        record(LocalDate.parse("2026-12-10"), bench, 80, 5);   // 첫 기록: PR 아님
        record(LocalDate.parse("2026-12-14"), bench, 85, 5);   // PR (80 -> 85)
        record(LocalDate.parse("2026-12-15"), squat, 100, 5);  // 첫 기록
        record(LocalDate.parse("2026-12-16"), bench, 85, 3);   // 동일 무게: PR 아님
        record(LocalDate.parse("2026-12-17"), squat, 110, 3);  // PR (100 -> 110)

        stats("/api/stats/summary?from=2026-12-14&to=2026-12-18")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.workoutCount").value(4))
                .andExpect(jsonPath("$.totalVolumeKg").value(85 * 5 + 100 * 5 + 85 * 3 + 110 * 3))
                .andExpect(jsonPath("$.streakDays").value(4))
                .andExpect(jsonPath("$.latestPr.exerciseName").value("스쿼트"))
                .andExpect(jsonPath("$.latestPr.weightKg").value(110.0))
                .andExpect(jsonPath("$.latestPr.achievedAt").value("2026-12-17"));
    }

    @Test
    void 연속_운동일은_기준일_전날까지_끊기지_않았으면_유지된다() throws Exception {
        record(LocalDate.parse("2026-12-01"), bench, 50, 10);
        record(LocalDate.parse("2026-12-02"), bench, 50, 10);

        stats("/api/stats/summary?from=2026-12-01&to=2026-12-03").andExpect(jsonPath("$.streakDays").value(2));
        stats("/api/stats/summary?from=2026-12-01&to=2026-12-04").andExpect(jsonPath("$.streakDays").value(0));
    }

    @Test
    void 주간_볼륨은_월요일_기준_버킷이고_빈_주는_0() throws Exception {
        record(LocalDate.parse("2026-11-30"), bench, 100, 10);  // 월요일
        record(LocalDate.parse("2026-12-06"), bench, 100, 5);   // 같은 주 일요일
        record(LocalDate.parse("2026-12-16"), squat, 100, 2);   // 2주 뒤

        stats("/api/stats/volume?period=week&from=2026-11-30&to=2026-12-20")
                .andExpect(jsonPath("$.length()").value(3))
                .andExpect(jsonPath("$[0].periodStart").value("2026-11-30"))
                .andExpect(jsonPath("$[0].volumeKg").value(1500.0))
                .andExpect(jsonPath("$[1].periodStart").value("2026-12-07"))
                .andExpect(jsonPath("$[1].volumeKg").value(0))
                .andExpect(jsonPath("$[2].volumeKg").value(200.0));

        stats("/api/stats/volume?period=month&from=2026-11-01&to=2026-12-31")
                .andExpect(jsonPath("$[0].periodStart").value("2026-11-01"))
                .andExpect(jsonPath("$[0].volumeKg").value(1000.0))
                .andExpect(jsonPath("$[1].volumeKg").value(700.0));
    }

    @Test
    void 부위별_비중은_볼륨이_큰_순서이고_합이_1() throws Exception {
        record(LocalDate.parse("2026-12-10"), squat, 100, 3);   // LEGS 300
        record(LocalDate.parse("2026-12-11"), bench, 50, 2);    // CHEST 100
        record(LocalDate.parse("2026-12-12"), running, 0, 30);  // CARDIO 0: 제외

        stats("/api/stats/body-parts?from=2026-12-01&to=2026-12-31")
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].bodyPart").value("LEGS"))
                .andExpect(jsonPath("$[0].ratio").value(0.75))
                .andExpect(jsonPath("$[1].ratio").value(0.25));
    }

    @Test
    void 히트맵은_해당_연도의_운동한_날만_반환한다() throws Exception {
        record(LocalDate.parse("2025-12-31"), bench, 50, 10);
        record(LocalDate.parse("2026-01-01"), bench, 50, 10);
        record(LocalDate.parse("2026-01-01"), squat, 100, 1);
        record(LocalDate.parse("2026-12-12"), running, 0, 30);

        stats("/api/stats/heatmap?year=2026")
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].date").value("2026-01-01"))
                .andExpect(jsonPath("$[0].volumeKg").value(600.0))
                .andExpect(jsonPath("$[1].volumeKg").value(0));
    }

    @Test
    void 종목별_추이는_일별_최고_무게와_추정_1RM() throws Exception {
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Seoul"));
        record(today.minusDays(5), bench, List.of(new int[]{80, 5}, new int[]{90, 1}));
        record(today, bench, List.of(new int[]{100, 3}));
        record(today.minusMonths(4), bench, List.of(new int[]{60, 10}));

        stats("/api/exercises/" + bench + "/progress?range=3m")
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].maxWeightKg").value(90.0))
                .andExpect(jsonPath("$[0].estimatedOneRepMaxKg").value(93.3))
                .andExpect(jsonPath("$[1].estimatedOneRepMaxKg").value(110.0));

        stats("/api/exercises/" + bench + "/progress?range=1y").andExpect(jsonPath("$.length()").value(3));
    }

    @Test
    void 잘못된_조회_조건은_400() throws Exception {
        stats("/api/stats/summary?from=2026-12-18&to=2026-12-01")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_DATE_RANGE"));
        stats("/api/stats/volume?from=2025-01-01&to=2026-12-31").andExpect(status().isBadRequest());
        stats("/api/stats/volume?period=day&from=2026-12-01&to=2026-12-31")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_INPUT"));
        stats("/api/stats/summary?from=2026-12-01")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("to"));
        stats("/api/exercises/" + bench + "/progress?range=5y").andExpect(status().isBadRequest());
    }

    @Test
    void 다른_사용자의_기록은_집계에_포함되지_않는다() throws Exception {
        record(LocalDate.parse("2026-12-10"), bench, 100, 10);
        String other = signupAndGetAccessToken(mockMvc);

        mockMvc.perform(get("/api/stats/summary?from=2026-12-01&to=2026-12-31")
                        .header(HttpHeaders.AUTHORIZATION, bearer(other)))
                .andExpect(jsonPath("$.workoutCount").value(0))
                .andExpect(jsonPath("$.totalVolumeKg").value(0))
                .andExpect(jsonPath("$.latestPr").doesNotExist());
    }

    private void record(LocalDate date, long exerciseId, int weightKg, int reps) throws Exception {
        record(date, exerciseId, List.<int[]>of(new int[]{weightKg, reps}));
    }

    private void record(LocalDate date, long exerciseId, List<int[]> sets) throws Exception {
        String setsJson = String.join(",", sets.stream()
                .map(s -> "{\"weightKg\":%d,\"reps\":%d}".formatted(s[0], s[1])).toList());
        mockMvc.perform(post("/api/workouts")
                        .header(HttpHeaders.AUTHORIZATION, bearer(token))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"performedAt":"%s","exercises":[{"exerciseId":%d,"sets":[%s]}]}
                                """.formatted(date, exerciseId, setsJson)))
                .andExpect(status().isCreated());
    }

    private ResultActions stats(String url) throws Exception {
        return mockMvc.perform(get(url).header(HttpHeaders.AUTHORIZATION, bearer(token)));
    }

    private long exerciseId(String name) throws Exception {
        String json = stats("/api/exercises?q=" + name).andReturn().getResponse().getContentAsString();
        List<Integer> ids = JsonPath.read(json, "$[?(@.name == '" + name + "')].id");
        return ids.getFirst();
    }
}
