package com.pathfinding.controller;

import com.pathfinding.repository.SolveHistoryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Chạy toàn bộ ứng dụng (thuật toán thật + H2) để chắc các tầng ghép với nhau đúng.
 */
@SpringBootTest
@AutoConfigureMockMvc
class PathfindingApiIntegrationTest {

    private static final String BODY = """
            {
              "grid": [[0,0,0,0],[1,1,0,1],[0,0,0,0]],
              "start": {"row": 0, "col": 0},
              "end": {"row": 2, "col": 0},
              "algorithm": "BFS",
              "directions": 4
            }
            """;

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private SolveHistoryRepository repository;

    @BeforeEach
    void clearHistory() {
        repository.deleteAll();
    }

    @Test
    void solveFindsShortestPathAndRecordsHistory() throws Exception {
        mockMvc.perform(post("/api/pathfinding/solve").contentType(MediaType.APPLICATION_JSON).content(BODY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.found").value(true))
                .andExpect(jsonPath("$.pathSteps").value(6))
                .andExpect(jsonPath("$.path[3].row").value(1))
                .andExpect(jsonPath("$.path[3].col").value(2))
                .andExpect(jsonPath("$.visited[0].row").value(0));

        mockMvc.perform(get("/api/pathfinding/history"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].algorithm").value("BFS"))
                .andExpect(jsonPath("$[0].rows").value(3));
    }

    @Test
    void unreachableTargetStillReturns200() throws Exception {
        String body = BODY.replace("[1,1,0,1]", "[1,1,1,1]");

        mockMvc.perform(post("/api/pathfinding/solve").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.found").value(false))
                .andExpect(jsonPath("$.path.length()").value(0))
                .andExpect(jsonPath("$.visitedCount").value(4));
    }

    @Test
    void compareReturnsFiveAlgorithms() throws Exception {
        mockMvc.perform(post("/api/pathfinding/compare").contentType(MediaType.APPLICATION_JSON).content(BODY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.results.length()").value(5))
                .andExpect(jsonPath("$.results[*].algorithm", hasItem("GREEDY")));
    }

    @Test
    void invalidGridReturnsDetailedErrors() throws Exception {
        String body = BODY.replace("[[0,0,0,0],[1,1,0,1],[0,0,0,0]]", "[[0,0,0,0],[1,1,0],[0,0,0,0]]");

        mockMvc.perform(post("/api/pathfinding/solve").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0]").value("Hàng 2 có 3 ô, trong khi các hàng phải có 4 ô"));
    }

    @Test
    void decimalCellValueIsRejected() throws Exception {
        String body = BODY.replace("[0,0,0,0],[1,1,0,1]", "[0,0.5,0,0],[1,1,0,1]");

        mockMvc.perform(post("/api/pathfinding/solve").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest());
    }

    @Test
    void swaggerDocsAreServed() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.info.title").value("Pathfinding Visualizer API"));
    }
}
