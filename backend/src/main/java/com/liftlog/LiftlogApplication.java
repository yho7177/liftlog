package com.liftlog;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class LiftlogApplication {

    public static void main(String[] args) {
        SpringApplication.run(LiftlogApplication.class, args);
    }
}
