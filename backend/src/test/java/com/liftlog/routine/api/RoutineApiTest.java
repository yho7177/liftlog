package com.liftlog.routine.api;

import static com.liftlog.support.AuthSupport.bearer;
import static com.liftlog.support.AuthSupport.signupAndGetAccessToken;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.nullValue;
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
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

@IntegrationTest
class RoutineApiTest {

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
    void 종목_순서와_세트를_저장하고_무게는_비워_둘_수_있다() throws Exception {
        long id = idOf(perform(post("/api/routines"), """
                {"name":" 상체 A ","exercises":[
                  {"exerciseId":%d,"sets":[{"weightKg":100,"reps":5}]},
                  {"exerciseId":%d,"sets":[{"weightKg":60,"reps":10},{"reps":8}]}]}
                """.formatted(squat, bench)).andExpect(status().isCreated()));

        perform(get("/api/routines/" + id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("상체 A"))
                .andExpect(jsonPath("$.exercises[*].exercise.name", contains("스쿼트", "벤치프레스")))
                .andExpect(jsonPath("$.exercises[1].sets[0].weightKg").value(60.0))
                .andExpect(jsonPath("$.exercises[1].sets[1].weightKg", nullValue()))
                .andExpect(jsonPath("$.exercises[1].sets[1].reps").value(8));
    }

    @Test
    void 목록은_내_루틴만_이름순() throws Exception {
        create("하체", squat);
        create("상체", bench);
        token = signupAndGetAccessToken(mockMvc);
        create("전신", bench);
        create("가슴", bench);

        perform(get("/api/routines")).andExpect(jsonPath("$[*].name", contains("가슴", "전신")));
    }

    @Test
    void 수정하면_이름과_종목을_전체_교체한다() throws Exception {
        long id = create("상체", bench);

        // 이름을 그대로 두어도 자기 자신과는 중복이 아님
        perform(put("/api/routines/" + id), body("상체", squat))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.exercises[*].exercise.name", contains("스쿼트")));
        perform(put("/api/routines/" + id), body("하체", squat)).andExpect(jsonPath("$.name").value("하체"));
    }

    @Test
    void 같은_이름의_루틴은_409() throws Exception {
        create("상체", bench);
        long other = create("하체", squat);

        perform(post("/api/routines"), body(" 상체 ", squat))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("DUPLICATE_ROUTINE"));
        perform(put("/api/routines/" + other), body("상체", squat)).andExpect(status().isConflict());
    }

    @Test
    void 삭제해도_기존_기록은_남는다() throws Exception {
        long id = create("상체", bench);
        perform(post("/api/workouts"), """
                {"performedAt":"2026-12-18","exercises":[{"exerciseId":%d,"sets":[{"weightKg":50,"reps":10}]}]}
                """.formatted(bench)).andExpect(status().isCreated());

        perform(delete("/api/routines/" + id)).andExpect(status().isNoContent());

        perform(get("/api/routines/" + id))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("ROUTINE_NOT_FOUND"));
        perform(get("/api/workouts")).andExpect(jsonPath("$.items.length()").value(1));
    }

    @Test
    void 다른_사용자의_루틴은_존재하지_않는_것처럼_404() throws Exception {
        long id = create("상체", bench);
        token = signupAndGetAccessToken(mockMvc);

        perform(get("/api/routines/" + id)).andExpect(status().isNotFound());
        perform(put("/api/routines/" + id), body("탈취", bench)).andExpect(status().isNotFound());
        perform(delete("/api/routines/" + id)).andExpect(status().isNotFound());
    }

    @Test
    void 없는_종목과_잘못된_입력은_저장할_수_없다() throws Exception {
        perform(post("/api/routines"), body("상체", 999_999L))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("EXERCISE_NOT_FOUND"));
        perform(post("/api/routines"), "{\"name\":\" \",\"exercises\":[]}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.length()").value(2));
    }

    private long create(String name, long exerciseId) throws Exception {
        return idOf(perform(post("/api/routines"), body(name, exerciseId)).andExpect(status().isCreated()));
    }

    private static String body(String name, long exerciseId) {
        return """
                {"name":"%s","exercises":[{"exerciseId":%d,"sets":[{"weightKg":50,"reps":10}]}]}
                """.formatted(name, exerciseId);
    }

    private long exerciseId(String name) throws Exception {
        String json = perform(get("/api/exercises?q=" + name)).andReturn().getResponse().getContentAsString();
        List<Integer> ids = JsonPath.read(json, "$[?(@.name == '" + name + "')].id");
        return ids.getFirst();
    }

    private ResultActions perform(MockHttpServletRequestBuilder builder) throws Exception {
        return mockMvc.perform(builder.header(HttpHeaders.AUTHORIZATION, bearer(token)));
    }

    private ResultActions perform(MockHttpServletRequestBuilder builder, String body) throws Exception {
        return perform(builder.contentType(MediaType.APPLICATION_JSON).content(body));
    }

    private static long idOf(ResultActions result) throws Exception {
        Number id = JsonPath.read(result.andReturn().getResponse().getContentAsString(), "$.id");
        return id.longValue();
    }
}
