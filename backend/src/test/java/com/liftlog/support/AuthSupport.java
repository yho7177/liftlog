package com.liftlog.support;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

import com.jayway.jsonpath.JsonPath;
import java.util.UUID;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

/** 테스트용 회원가입 후 Access 토큰을 반환한다. */
public final class AuthSupport {

    private AuthSupport() {
    }

    public static String uniqueEmail() {
        return "user-" + UUID.randomUUID() + "@example.com";
    }

    public static String signupAndGetAccessToken(MockMvc mockMvc) throws Exception {
        String body = """
                {"email":"%s","password":"password123","nickname":"lifter"}
                """.formatted(uniqueEmail());
        String response = mockMvc.perform(post("/api/auth/signup")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andReturn().getResponse().getContentAsString();
        return JsonPath.read(response, "$.accessToken");
    }

    public static String bearer(String accessToken) {
        return "Bearer " + accessToken;
    }
}
