package com.liftlog.goal.api;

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
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.temporal.TemporalAdjusters;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

@IntegrationTest
class GoalApiTest {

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
    void 목표가_없으면_주간_목표는_null_종목_목표는_빈_목록() throws Exception {
        goals(token)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.weekly").isEmpty())
                .andExpect(jsonPath("$.exercises.length()").value(0));
    }

    @Test
    void 주간_목표는_월요일부터_오늘까지의_횟수를_센다() throws Exception {
        LocalDate today = LocalDate.now(ZoneId.of("Asia/Seoul"));
        LocalDate monday = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));
        record(token, monday.minusDays(1), bench, 60);
        record(token, monday, bench, 60);
        record(token, today, squat, 100);

        setWeekly("4").andExpect(status().isNoContent());
        goals(token)
                .andExpect(jsonPath("$.weekly.targetCount").value(4))
                .andExpect(jsonPath("$.weekly.currentCount").value(2))
                .andExpect(jsonPath("$.weekly.weekStart").value(monday.toString()));

        setWeekly("3");
        goals(token).andExpect(jsonPath("$.weekly.targetCount").value(3));

        send(delete("/api/goals/weekly"), token).andExpect(status().isNoContent());
        goals(token).andExpect(jsonPath("$.weekly").isEmpty());
    }

    @Test
    void 종목_목표는_최고_무게와_처음_달성한_날을_보여준다() throws Exception {
        record(token, LocalDate.parse("2026-12-01"), bench, 90);
        record(token, LocalDate.parse("2026-12-08"), bench, 100);
        record(token, LocalDate.parse("2026-12-10"), bench, 105);

        setExercise(bench, "100").andExpect(status().isNoContent());
        setExercise(squat, "120.5").andExpect(status().isNoContent());

        goals(token)
                .andExpect(jsonPath("$.exercises.length()").value(2))
                .andExpect(jsonPath("$.exercises[0].exerciseName").value("벤치프레스"))
                .andExpect(jsonPath("$.exercises[0].bestWeightKg").value(105.0))
                .andExpect(jsonPath("$.exercises[0].achievedAt").value("2026-12-08"))
                .andExpect(jsonPath("$.exercises[1].targetWeightKg").value(120.5))
                .andExpect(jsonPath("$.exercises[1].bestWeightKg").isEmpty())
                .andExpect(jsonPath("$.exercises[1].achievedAt").isEmpty());
    }

    @Test
    void 같은_종목에_다시_설정하면_목표가_바뀌고_삭제는_멱등() throws Exception {
        setExercise(bench, "100");
        setExercise(bench, "110").andExpect(status().isNoContent());
        goals(token)
                .andExpect(jsonPath("$.exercises.length()").value(1))
                .andExpect(jsonPath("$.exercises[0].targetWeightKg").value(110.0));

        send(delete("/api/goals/exercises/" + bench), token).andExpect(status().isNoContent());
        send(delete("/api/goals/exercises/" + bench), token).andExpect(status().isNoContent());
        goals(token).andExpect(jsonPath("$.exercises.length()").value(0));
    }

    @Test
    void 잘못된_목표값은_400_없는_종목은_404() throws Exception {
        setWeekly("0").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("targetCount"));
        setWeekly("15").andExpect(status().isBadRequest());
        setWeekly("null").andExpect(status().isBadRequest());
        setExercise(bench, "0").andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("targetWeightKg"));
        setExercise(999_999, "100").andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("EXERCISE_NOT_FOUND"));
    }

    @Test
    void 다른_사용자의_목표와_기록은_섞이지_않는다() throws Exception {
        setWeekly("4");
        setExercise(bench, "100");
        String other = signupAndGetAccessToken(mockMvc);
        record(other, LocalDate.parse("2026-12-10"), bench, 150);

        goals(token).andExpect(jsonPath("$.exercises[0].bestWeightKg").isEmpty());
        goals(other)
                .andExpect(jsonPath("$.weekly").isEmpty())
                .andExpect(jsonPath("$.exercises.length()").value(0));
    }

    private ResultActions goals(String accessToken) throws Exception {
        return send(get("/api/goals"), accessToken);
    }

    private ResultActions setWeekly(String count) throws Exception {
        return send(put("/api/goals/weekly").contentType(MediaType.APPLICATION_JSON)
                .content("{\"targetCount\":%s}".formatted(count)), token);
    }

    private ResultActions setExercise(long exerciseId, String weightKg) throws Exception {
        return send(put("/api/goals/exercises/" + exerciseId).contentType(MediaType.APPLICATION_JSON)
                .content("{\"targetWeightKg\":%s}".formatted(weightKg)), token);
    }

    private void record(String accessToken, LocalDate date, long exerciseId, int weightKg) throws Exception {
        send(post("/api/workouts").contentType(MediaType.APPLICATION_JSON).content("""
                {"performedAt":"%s","exercises":[{"exerciseId":%d,"sets":[{"weightKg":%d,"reps":5}]}]}
                """.formatted(date, exerciseId, weightKg)), accessToken).andExpect(status().isCreated());
    }

    private ResultActions send(MockHttpServletRequestBuilder request, String accessToken) throws Exception {
        return mockMvc.perform(request.header(HttpHeaders.AUTHORIZATION, bearer(accessToken)));
    }

    private long exerciseId(String name) throws Exception {
        String json = send(get("/api/exercises?q=" + name), token).andReturn().getResponse().getContentAsString();
        List<Integer> ids = JsonPath.read(json, "$[?(@.name == '" + name + "')].id");
        return ids.getFirst();
    }
}
