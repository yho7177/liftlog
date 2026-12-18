package com.liftlog.global.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.liftlog.support.IntegrationTest;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;

@IntegrationTest
class ApiDocsTest {

    private static final Path SPEC_FILE = Path.of("..", "docs", "openapi.yaml");

    @Autowired
    MockMvc mockMvc;

    @Test
    void OpenAPI_명세는_인증_없이_조회된다() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.paths['/api/auth/login']").exists())
                .andExpect(jsonPath("$.components.securitySchemes.bearerAuth.scheme").value("bearer"));
    }

    /**
     * 저장소의 docs/openapi.yaml이 실제 API와 일치하는지 검증한다.
     * 명세 갱신: ./gradlew test --tests '*ApiDocsTest' -Dopenapi.export=true
     */
    @Test
    void 저장소의_OpenAPI_명세가_실제_API와_일치한다() throws Exception {
        String actual = mockMvc.perform(get("/v3/api-docs.yaml"))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString(StandardCharsets.UTF_8);
        if (Boolean.getBoolean("openapi.export")) {
            Files.writeString(SPEC_FILE, actual, StandardCharsets.UTF_8);
        }
        assertThat(Files.readString(SPEC_FILE, StandardCharsets.UTF_8))
                .as("docs/openapi.yaml이 최신이 아닙니다. -Dopenapi.export=true로 갱신하세요.")
                .isEqualTo(actual);
    }
}
