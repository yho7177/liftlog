package com.liftlog;

import com.liftlog.support.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

@SpringBootTest
@Import(TestcontainersConfiguration.class)
class LiftlogApplicationTests {

    @Test
    void contextLoadsAndSchemaMatchesEntities() {
        // Flyway 마이그레이션 적용 후 ddl-auto=validate로 엔티티 매핑 검증
    }
}
