package com.liftlog.workout.api;

import static com.liftlog.support.AuthSupport.bearer;
import static com.liftlog.support.AuthSupport.signupAndGetAccessToken;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.jayway.jsonpath.JsonPath;
import com.liftlog.support.IntegrationTest;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

@IntegrationTest
class WorkoutApiTest {

    @Autowired
    MockMvc mockMvc;

    String token;
    long bench;
    long squat;

    @BeforeEach
    void setUp() throws Exception {
        token = signupAndGetAccessToken(mockMvc);
        bench = exerciseId("벤치프레스");
        squat = exerciseId("스쿼트");
    }

    @Test
    void 세션_종목_세트를_한번에_저장하고_상세를_조회한다() throws Exception {
        String body = """
                {"performedAt":"2026-12-18","memo":"상체","durationMin":60,
                 "exercises":[
                   {"exerciseId":%d,"sets":[{"weightKg":60,"reps":10},{"weightKg":62.5,"reps":8}]},
                   {"exerciseId":%d,"sets":[{"weightKg":100,"reps":5}]}]}
                """.formatted(bench, squat);
        long id = idOf(perform(post("/api/workouts"), body)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalVolumeKg").value(1600.0))
                .andExpect(jsonPath("$.exercises[0].exercise.name").value("벤치프레스"))
                .andExpect(jsonPath("$.exercises[0].sets[1].setNo").value(2)));

        perform(get("/api/workouts/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.memo").value("상체"))
                .andExpect(jsonPath("$.exercises.length()").value(2))
                .andExpect(jsonPath("$.exercises[1].sets[0].weightKg").value(100.0));
    }

    @Test
    void 수정하면_종목과_세트를_전체_교체한다() throws Exception {
        long id = create("2026-12-18", bench);
        String body = """
                {"performedAt":"2026-12-19","exercises":[{"exerciseId":%d,"sets":[{"weightKg":110,"reps":3}]}]}
                """.formatted(squat);

        perform(put("/api/workouts/" + id), body)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.performedAt").value("2026-12-19"))
                .andExpect(jsonPath("$.exercises.length()").value(1))
                .andExpect(jsonPath("$.exercises[0].exercise.name").value("스쿼트"))
                .andExpect(jsonPath("$.totalVolumeKg").value(330.0));
    }

    @Test
    void 삭제하면_조회되지_않는다() throws Exception {
        long id = create("2026-12-18", bench);

        perform(delete("/api/workouts/" + id)).andExpect(status().isNoContent());
        perform(get("/api/workouts/" + id))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("WORKOUT_NOT_FOUND"));
    }

    @Test
    void 다른_사용자의_기록은_존재하지_않는_것처럼_404() throws Exception {
        long id = create("2026-12-18", bench);
        String other = signupAndGetAccessToken(mockMvc);

        mockMvc.perform(get("/api/workouts/" + id).header(HttpHeaders.AUTHORIZATION, bearer(other)))
                .andExpect(status().isNotFound());
        mockMvc.perform(delete("/api/workouts/" + id).header(HttpHeaders.AUTHORIZATION, bearer(other)))
                .andExpect(status().isNotFound());
        perform(get("/api/workouts/" + id)).andExpect(status().isOk());
    }

    @Test
    void 다른_사용자의_종목이나_없는_종목으로는_기록할_수_없다() throws Exception {
        String other = signupAndGetAccessToken(mockMvc);
        String created = mockMvc.perform(post("/api/exercises")
                        .header(HttpHeaders.AUTHORIZATION, bearer(other))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"비밀 종목\",\"bodyPart\":\"CORE\"}"))
                .andReturn().getResponse().getContentAsString();
        int othersExercise = JsonPath.read(created, "$.id");

        for (long exerciseId : List.of((long) othersExercise, 999_999L)) {
            perform(post("/api/workouts"), """
                    {"performedAt":"2026-12-18","exercises":[{"exerciseId":%d,"sets":[{"weightKg":10,"reps":10}]}]}
                    """.formatted(exerciseId))
                    .andExpect(status().isNotFound())
                    .andExpect(jsonPath("$.code").value("EXERCISE_NOT_FOUND"));
        }
    }

    @Test
    void 입력값을_검증한다() throws Exception {
        perform(post("/api/workouts"), "{\"performedAt\":null,\"exercises\":[]}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.length()").value(2));

        perform(post("/api/workouts"), """
                {"performedAt":"2026-12-18","exercises":[{"exerciseId":%d,"sets":[{"weightKg":-1,"reps":0}]}]}
                """.formatted(bench))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_INPUT"));
    }

    @Test
    void 목록은_날짜_최신순_커서_페이징() throws Exception {
        long d15 = create("2026-12-15", bench);
        long d17a = create("2026-12-17", bench);
        long d17b = create("2026-12-17", squat);
        long d18 = create("2026-12-18", bench);
        long d16 = create("2026-12-16", squat);

        String page1 = list("?size=2")
                .andExpect(jsonPath("$.items[0].id").value(d18))
                .andExpect(jsonPath("$.items[1].id").value(d17b))
                .andReturn().getResponse().getContentAsString();
        Number cursor1 = JsonPath.read(page1, "$.nextCursor");

        String page2 = list("?size=2&cursor=" + cursor1)
                .andExpect(jsonPath("$.items[0].id").value(d17a))
                .andExpect(jsonPath("$.items[1].id").value(d16))
                .andReturn().getResponse().getContentAsString();
        Number cursor2 = JsonPath.read(page2, "$.nextCursor");

        list("?size=2&cursor=" + cursor2)
                .andExpect(jsonPath("$.items.length()").value(1))
                .andExpect(jsonPath("$.items[0].id").value(d15))
                .andExpect(jsonPath("$.nextCursor").isEmpty());
    }

    @Test
    void 이전_날짜_최고_무게를_넘으면_개인_최고기록으로_응답한다() throws Exception {
        save(post("/api/workouts"), "2026-12-10", bench, 60).andExpect(jsonPath("$.newRecords.length()").value(0));
        save(post("/api/workouts"), "2026-12-12", bench, 70);

        // 같은 무게는 갱신 아님, 처음 기록한 종목은 비교 대상 없음
        save(post("/api/workouts"), "2026-12-14", bench, 70).andExpect(jsonPath("$.newRecords.length()").value(0));
        long id = idOf(save(post("/api/workouts"), "2026-12-16", bench, 72.5)
                .andExpect(jsonPath("$.newRecords.length()").value(1))
                .andExpect(jsonPath("$.newRecords[0].exerciseName").value("벤치프레스"))
                .andExpect(jsonPath("$.newRecords[0].weightKg").value(72.5))
                .andExpect(jsonPath("$.newRecords[0].previousBestKg").value(70.0)));

        // 수정 시 자기 자신의 이전 값과는 비교하지 않음, 이후 날짜 기록은 비교 대상 아님
        save(put("/api/workouts/" + id), "2026-12-16", bench, 75)
                .andExpect(jsonPath("$.newRecords[0].weightKg").value(75.0))
                .andExpect(jsonPath("$.newRecords[0].previousBestKg").value(70.0));
        save(post("/api/workouts"), "2026-12-11", bench, 65)
                .andExpect(jsonPath("$.newRecords[0].previousBestKg").value(60.0));
    }

    private ResultActions save(org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder builder,
                               String date, long exerciseId, double weight) throws Exception {
        return perform(builder, """
                {"performedAt":"%s","exercises":[{"exerciseId":%d,"sets":[{"weightKg":%s,"reps":5}]}]}
                """.formatted(date, exerciseId, weight)).andExpect(status().is2xxSuccessful());
    }

    @Test
    void 페이지_크기는_1에서_50() throws Exception {
        list("?size=0").andExpect(status().isBadRequest()).andExpect(jsonPath("$.code").value("INVALID_INPUT"));
        list("?size=51").andExpect(status().isBadRequest());
    }

    private long create(String date, long exerciseId) throws Exception {
        return idOf(perform(post("/api/workouts"), """
                {"performedAt":"%s","exercises":[{"exerciseId":%d,"sets":[{"weightKg":50,"reps":10}]}]}
                """.formatted(date, exerciseId)).andExpect(status().isCreated()));
    }

    private ResultActions list(String query) throws Exception {
        return perform(get("/api/workouts" + query));
    }

    private long exerciseId(String name) throws Exception {
        String json = perform(get("/api/exercises?q=" + name)).andReturn().getResponse().getContentAsString();
        List<Integer> ids = JsonPath.read(json, "$[?(@.name == '" + name + "')].id");
        return ids.getFirst();
    }

    private ResultActions perform(org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder builder)
            throws Exception {
        return mockMvc.perform(builder.header(HttpHeaders.AUTHORIZATION, bearer(token)));
    }

    private ResultActions perform(org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder builder,
                                  String body) throws Exception {
        return perform(builder.contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private static long idOf(ResultActions result) throws Exception {
        Number id = JsonPath.read(result.andReturn().getResponse().getContentAsString(), "$.id");
        return id.longValue();
    }
}
