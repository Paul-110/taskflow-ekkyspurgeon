package com.spurgeon.taskflow.taskflow_backend;

import org.springframework.boot.SpringApplication;

public class TestTaskflowBackendApplication {

	public static void main(String[] args) {
		SpringApplication.from(com.spurgeon.taskflow.TaskFlowApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
