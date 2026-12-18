package com.liftlog.exercise.api;

import static com.liftlog.support.AuthSupport.bearer;
import static com.liftlog.support.AuthSupport.signupAndGetAccessToken;
import static org.hamcrest.Matchers.everyItem;
import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.liftlog.support.IntegrationTest;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

@IntegrationTest
class ExerciseApiTest {

    @Autowired
    MockMvc mockMvc;

    String token;

    @BeforeEach
    void setUp() throws Exception {
        token = signupAndGetAccessToken(mockMvc);
    }

    @Test
    void 기본_종목_전체를_조회한다() throws Exception {
        search("")
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(20))
                .andExpect(jsonPath("$[*].custom", everyItem(org.hamcrest.Matchers.is(false))));
    }

    @Test
    void 부위와_키워드로_필터링한다() throws Exception {
        search("?bodyPart=LEGS")
                .andExpect(jsonPath("$.length()").value(4))
                .andExpect(jsonPath("$[*].bodyPart", everyItem(org.hamcrest.Matchers.is("LEGS"))));

        search("?q=데드리프트")
                .andExpect(jsonPath("$[*].name", hasItem("데드리프트")))
                .andExpect(jsonPath("$[*].name", hasItem("루마니안 데드리프트")))
                .andExpect(jsonPath("$.length()").value(2));
    }

    @Test
    void LIKE_특수문자는_문자_그대로_검색한다() throws Exception {
        search("?q=%25").andExpect(jsonPath("$.length()").value(0));
        search("?q=_").andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void 사용자_종목은_만든_사람에게만_보인다() throws Exception {
        create("{\"name\":\"불가리안 스플릿 스쿼트\",\"bodyPart\":\"LEGS\"}")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.custom").value(true));

        search("?q=불가리안").andExpect(jsonPath("$.length()").value(1));

        String other = signupAndGetAccessToken(mockMvc);
        mockMvc.perform(get("/api/exercises?q=불가리안").header(HttpHeaders.AUTHORIZATION, bearer(other)))
                .andExpect(jsonPath("$[*].name", not(hasItem("불가리안 스플릿 스쿼트"))));
    }

    @Test
    void 기본_종목이나_내_종목과_이름이_같으면_409() throws Exception {
        create("{\"name\":\" 벤치프레스 \",\"bodyPart\":\"CHEST\"}")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("DUPLICATE_EXERCISE"));

        create("{\"name\":\"Cable Fly\",\"bodyPart\":\"CHEST\"}").andExpect(status().isCreated());
        create("{\"name\":\"cable fly\",\"bodyPart\":\"CHEST\"}").andExpect(status().isConflict());
    }

    @Test
    void 종목_입력값을_검증한다() throws Exception {
        create("{\"name\":\"\",\"bodyPart\":null}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.length()").value(2));

        search("?bodyPart=WINGS")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors[0].field").value("bodyPart"));
    }

    private ResultActions search(String query) throws Exception {
        return mockMvc.perform(get("/api/exercises" + query).header(HttpHeaders.AUTHORIZATION, bearer(token)));
    }

    private ResultActions create(String body) throws Exception {
        return mockMvc.perform(post("/api/exercises")
                .header(HttpHeaders.AUTHORIZATION, bearer(token))
                .contentType(MediaType.APPLICATION_JSON)
                .content(body));
    }
}
