package com.spurgeon.taskflow;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import jakarta.annotation.PreDestroy;
import lombok.extern.slf4j.Slf4j;

@SpringBootApplication
@Slf4j
public class TaskFlowApplication {

    public static void main(String[] args) {
        SpringApplication.run(TaskFlowApplication.class, args);
    }

    @Bean
    public ShutdownHook shutdownHook() {
        return new ShutdownHook();
    }

    public static class ShutdownHook {
        @PreDestroy
        public void onShutdown() {
            log.info("TaskFlow shutting down...");
        }
    }
}
