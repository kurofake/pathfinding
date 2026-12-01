package com.pathfinding.controller;

import com.pathfinding.algorithm.AlgorithmType;
import com.pathfinding.dto.AlgorithmInfo;
import com.pathfinding.dto.CompareResponse;
import com.pathfinding.dto.GridRequest;
import com.pathfinding.dto.PointDto;
import com.pathfinding.dto.SolveRequest;
import com.pathfinding.dto.SolveResponse;
import com.pathfinding.exception.InvalidGridException;
import com.pathfinding.service.PathfindingService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasItem;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.options;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(PathfindingController.class)
class PathfindingControllerTest {

    private static final String VALID_BODY = """
            {
              "grid": [[0,0,0],[1,1,0],[0,0,0]],
              "start": {"row": 0, "col": 0},
              "end": {"row": 2, "col": 0},
              "algorithm": "A_STAR",
              "directions": 4
            }
            """;

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private PathfindingService service;

    private static SolveResponse sampleResponse() {
        return SolveResponse.builder()
                .algorithm(AlgorithmType.A_STAR)
                .algorithmName("A*")
                .found(true)
                .path(List.of(new PointDto(0, 0), new PointDto(0, 1)))
                .visited(List.of(new PointDto(0, 0), new PointDto(0, 1)))
                .pathLength(1.0)
                .pathSteps(1)
                .visitedCount(2)
                .executionTimeMs(0.01)
                .build();
    }

    @Test
    void solveReturnsResult() throws Exception {
        when(service.solve(any(SolveRequest.class))).thenReturn(sampleResponse());

        mockMvc.perform(post("/api/pathfinding/solve").contentType(MediaType.APPLICATION_JSON).content(VALID_BODY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.algorithm").value("A_STAR"))
                .andExpect(jsonPath("$.found").value(true))
                .andExpect(jsonPath("$.path[1].col").value(1))
                .andExpect(jsonPath("$.visitedCount").value(2))
                .andExpect(jsonPath("$.pathLength").value(1.0));
    }

    @Test
    void solveAcceptsLowerCaseAlgorithmName() throws Exception {
        when(service.solve(any(SolveRequest.class))).thenReturn(sampleResponse());

        mockMvc.perform(post("/api/pathfinding/solve").contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY.replace("A_STAR", "a_star")))
                .andExpect(status().isOk());
    }

    @Test
    void missingFieldsReturnVietnameseMessages() throws Exception {
        mockMvc.perform(post("/api/pathfinding/solve").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Dữ liệu không hợp lệ"))
                .andExpect(jsonPath("$.errors", hasItem("Ma trận không được để trống")))
                .andExpect(jsonPath("$.errors", hasItem("Chưa chọn điểm bắt đầu")))
                .andExpect(jsonPath("$.errors", hasItem("Chưa chọn điểm đích")))
                .andExpect(jsonPath("$.errors", hasItem("Chưa chọn thuật toán")));
        verify(service, never()).solve(any());
    }

    @Test
    void negativeCoordinateIsRejected() throws Exception {
        String body = VALID_BODY.replace("\"start\": {\"row\": 0", "\"start\": {\"row\": -1");

        mockMvc.perform(post("/api/pathfinding/solve").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors", hasItem("Chỉ số hàng không được âm")));
    }

    @Test
    void unknownAlgorithmReturnsHelpfulMessage() throws Exception {
        mockMvc.perform(post("/api/pathfinding/solve").contentType(MediaType.APPLICATION_JSON)
                        .content(VALID_BODY.replace("A_STAR", "SUPER_FAST")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0]", containsString("Thuật toán không hợp lệ")))
                .andExpect(jsonPath("$.errors[0]", containsString("SUPER_FAST")));
    }

    @Test
    void malformedJsonIsRejected() throws Exception {
        mockMvc.perform(post("/api/pathfinding/solve").contentType(MediaType.APPLICATION_JSON).content("{grid:"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0]").value("Không đọc được JSON trong request"));
    }

    @Test
    void gridOfWrongShapeIsRejected() throws Exception {
        String body = VALID_BODY.replace("[[0,0,0],[1,1,0],[0,0,0]]", "\"abc\"");

        mockMvc.perform(post("/api/pathfinding/solve").contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0]", containsString("Cấu trúc JSON")));
    }

    @Test
    void invalidGridFromServiceBecomes400() throws Exception {
        when(service.solve(any(SolveRequest.class)))
                .thenThrow(new InvalidGridException(List.of("Điểm bắt đầu không được đặt trên tường")));

        mockMvc.perform(post("/api/pathfinding/solve").contentType(MediaType.APPLICATION_JSON).content(VALID_BODY))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Ma trận không hợp lệ"))
                .andExpect(jsonPath("$.errors[0]").value("Điểm bắt đầu không được đặt trên tường"));
    }

    @Test
    void unexpectedErrorBecomes500WithoutLeakingDetails() throws Exception {
        when(service.solve(any(SolveRequest.class))).thenThrow(new IllegalStateException("bí mật"));

        mockMvc.perform(post("/api/pathfinding/solve").contentType(MediaType.APPLICATION_JSON).content(VALID_BODY))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.message", containsString("lỗi phía máy chủ")));
    }

    @Test
    void wrongContentTypeReturns415() throws Exception {
        mockMvc.perform(post("/api/pathfinding/solve").contentType(MediaType.TEXT_PLAIN).content("x"))
                .andExpect(status().isUnsupportedMediaType());
    }

    @Test
    void compareReturnsAllResults() throws Exception {
        when(service.compare(any(GridRequest.class)))
                .thenReturn(CompareResponse.builder().results(List.of(sampleResponse(), sampleResponse())).build());

        mockMvc.perform(post("/api/pathfinding/compare").contentType(MediaType.APPLICATION_JSON).content(VALID_BODY))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.results.length()").value(2));
    }

    @Test
    void compareValidatesInput() throws Exception {
        mockMvc.perform(post("/api/pathfinding/compare").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"grid\": [], \"start\": {\"row\":0,\"col\":0}, \"end\": {\"row\":0,\"col\":1}}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.errors[0]").value("Ma trận không được để trống"));
    }

    @Test
    void algorithmsEndpointListsStrategies() throws Exception {
        when(service.availableAlgorithms()).thenReturn(List.of(AlgorithmInfo.from(AlgorithmType.DIJKSTRA)));

        mockMvc.perform(get("/api/pathfinding/algorithms"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].id").value("DIJKSTRA"))
                .andExpect(jsonPath("$[0].name").value("Dijkstra"));
    }

    @Test
    void historyEndpointReturnsList() throws Exception {
        when(service.recentHistory()).thenReturn(List.of());

        mockMvc.perform(get("/api/pathfinding/history"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));
    }

    @Test
    void corsPreflightAllowsFrontendOrigin() throws Exception {
        mockMvc.perform(options("/api/pathfinding/solve")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"));
    }

    @Test
    void corsRejectsUnknownOrigin() throws Exception {
        mockMvc.perform(options("/api/pathfinding/solve")
                        .header("Origin", "http://evil.example")
                        .header("Access-Control-Request-Method", "POST"))
                .andExpect(status().isForbidden());
    }
}
