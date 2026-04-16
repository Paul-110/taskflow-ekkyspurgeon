package com.spurgeon.taskflow.taskflow_backend;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@Import(TestcontainersConfiguration.class)
@SpringBootTest
@AutoConfigureMockMvc
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class ProjectTaskIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private static String authToken;
    private static String projectId;
    private static String taskId;

    @Test
    @Order(1)
    void setup_registerUserAndGetToken() throws Exception {
        String body = """
                {"name": "Project Tester", "email": "project_tester@test.com", "password": "securePass123"}
                """;

        MvcResult result = mockMvc.perform(post("/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isCreated())
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        authToken = json.get("token").asText();
    }

    @Test
    @Order(2)
    void createProject_shouldReturn201() throws Exception {
        String body = """
                {"name": "Test Project", "description": "Integration test project"}
                """;

        MvcResult result = mockMvc.perform(post("/projects")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("Authorization", "Bearer " + authToken)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Test Project"))
                .andExpect(jsonPath("$.description").value("Integration test project"))
                .andExpect(jsonPath("$.owner_id").isNotEmpty())
                .andExpect(jsonPath("$.id").isNotEmpty())
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        projectId = json.get("id").asText();
    }

    @Test
    @Order(3)
    void getProjects_shouldReturnListWithOneProject() throws Exception {
        mockMvc.perform(get("/projects")
                        .header("Authorization", "Bearer " + authToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(1)))
                .andExpect(jsonPath("$.content[0].name").value("Test Project"));
    }

    @Test
    @Order(4)
    void getProjectDetail_shouldReturnProjectWithEmptyTasks() throws Exception {
        mockMvc.perform(get("/projects/" + projectId)
                        .header("Authorization", "Bearer " + authToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Test Project"))
                .andExpect(jsonPath("$.tasks").isArray())
                .andExpect(jsonPath("$.tasks", hasSize(0)));
    }

    @Test
    @Order(5)
    void createTask_shouldReturn201() throws Exception {
        String body = """
                {"title": "Test Task", "description": "Do something", "status": "todo", "priority": "high"}
                """;

        MvcResult result = mockMvc.perform(post("/projects/" + projectId + "/tasks")
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("Authorization", "Bearer " + authToken)
                        .content(body))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Test Task"))
                .andExpect(jsonPath("$.status").value("todo"))
                .andExpect(jsonPath("$.priority").value("high"))
                .andExpect(jsonPath("$.project_id").value(projectId))
                .andReturn();

        JsonNode json = objectMapper.readTree(result.getResponse().getContentAsString());
        taskId = json.get("id").asText();
    }

    @Test
    @Order(6)
    void updateTask_shouldChangeStatus() throws Exception {
        String body = """
                {"status": "in_progress"}
                """;

        mockMvc.perform(patch("/tasks/" + taskId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("Authorization", "Bearer " + authToken)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("in_progress"))
                .andExpect(jsonPath("$.title").value("Test Task"));
    }

    @Test
    @Order(7)
    void getProjectStats_shouldReturnCounts() throws Exception {
        mockMvc.perform(get("/projects/" + projectId + "/stats")
                        .header("Authorization", "Bearer " + authToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.total").value(1))
                .andExpect(jsonPath("$.in_progress").value(1))
                .andExpect(jsonPath("$.todo").value(0))
                .andExpect(jsonPath("$.done").value(0));
    }

    @Test
    @Order(8)
    void updateProject_shouldRename() throws Exception {
        String body = """
                {"name": "Renamed Project"}
                """;

        mockMvc.perform(put("/projects/" + projectId)
                        .contentType(MediaType.APPLICATION_JSON)
                        .header("Authorization", "Bearer " + authToken)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Renamed Project"));
    }

    @Test
    @Order(9)
    void deleteTask_shouldReturn204() throws Exception {
        mockMvc.perform(delete("/tasks/" + taskId)
                        .header("Authorization", "Bearer " + authToken))
                .andExpect(status().isNoContent());
    }

    @Test
    @Order(10)
    void deleteProject_shouldReturn204() throws Exception {
        mockMvc.perform(delete("/projects/" + projectId)
                        .header("Authorization", "Bearer " + authToken))
                .andExpect(status().isNoContent());
    }

    @Test
    @Order(11)
    void getProjects_afterDelete_shouldBeEmpty() throws Exception {
        mockMvc.perform(get("/projects")
                        .header("Authorization", "Bearer " + authToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.content", hasSize(0)));
    }
}
