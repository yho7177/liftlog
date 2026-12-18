package com.liftlog.global.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import io.swagger.v3.oas.models.media.Schema;
import java.util.List;
import java.util.Set;
import java.util.Map;
import org.springdoc.core.customizers.OpenApiCustomizer;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    private static final String BEARER = "bearerAuth";

    @Bean
    OpenAPI liftlogOpenApi() {
        return new OpenAPI()
                .info(new Info().title("HealthLog API").version("0.1.0").description("HealthLog 운동 기록 대시보드 REST API"))
                .components(new Components().addSecuritySchemes(BEARER,
                        new SecurityScheme().type(SecurityScheme.Type.HTTP).scheme("bearer").bearerFormat("JWT")))
                .addServersItem(new Server().url("/"))
                .addSecurityItem(new SecurityRequirement().addList(BEARER));
    }

    /**
     * 응답 모델의 속성은 모두 required로 표시한다(null 값도 직렬화되므로 키는 항상 존재).
     * null이 올 수 있는 속성은 @Schema(nullable = true)로 표시하고, 참조 타입이면 anyOf [ref, null]로 바꾼다.
     * 요청 모델(*Request)은 Bean Validation 애너테이션 기준을 그대로 따른다.
     */
    @Bean
    @SuppressWarnings({"rawtypes", "unchecked"})
    OpenApiCustomizer responseSchemaCustomizer() {
        return openApi -> openApi.getComponents().getSchemas().forEach((name, schema) -> {
            if (name.endsWith("Request") || schema.getProperties() == null) {
                return;
            }
            Map<String, Schema> properties = schema.getProperties();
            properties.replaceAll((key, property) -> isNullableRef(property)
                    ? new Schema<>().anyOf(List.of(new Schema<>().$ref(property.get$ref()), new Schema<>().types(Set.of("null"))))
                    : property);
            schema.setRequired(properties.keySet().stream().sorted().toList());
        });
    }

    private static boolean isNullableRef(Schema<?> schema) {
        return schema.get$ref() != null
                && (Boolean.TRUE.equals(schema.getNullable()) || (schema.getTypes() != null && schema.getTypes().contains("null")));
    }
}
