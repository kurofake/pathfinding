package com.pathfinding.controller;

import com.pathfinding.dto.AlgorithmInfo;
import com.pathfinding.dto.ApiError;
import com.pathfinding.dto.CompareResponse;
import com.pathfinding.dto.GridRequest;
import com.pathfinding.dto.HistoryEntry;
import com.pathfinding.dto.SolveRequest;
import com.pathfinding.dto.SolveResponse;
import com.pathfinding.service.PathfindingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/pathfinding")
@RequiredArgsConstructor
@Tag(name = "Pathfinding", description = "Tìm đường trên ma trận")
public class PathfindingController {

    private final PathfindingService service;

    @Operation(summary = "Danh sách thuật toán hỗ trợ")
    @GetMapping("/algorithms")
    public List<AlgorithmInfo> algorithms() {
        return service.availableAlgorithms();
    }

    @Operation(summary = "Chạy một thuật toán",
            description = "Trả về đường đi, các ô đã duyệt theo thứ tự, độ dài, số ô duyệt và thời gian chạy.")
    @ApiResponse(responseCode = "200", description = "Thành công (kể cả khi không có đường đi)")
    @ApiResponse(responseCode = "400", description = "Dữ liệu không hợp lệ",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @PostMapping("/solve")
    public SolveResponse solve(@Valid @RequestBody SolveRequest request) {
        return service.solve(request);
    }

    @Operation(summary = "So sánh mọi thuật toán trên cùng ma trận")
    @ApiResponse(responseCode = "200", description = "Thành công")
    @ApiResponse(responseCode = "400", description = "Dữ liệu không hợp lệ",
            content = @Content(schema = @Schema(implementation = ApiError.class)))
    @PostMapping("/compare")
    public CompareResponse compare(@Valid @RequestBody GridRequest request) {
        return service.compare(request);
    }

    @Operation(summary = "20 lần chạy gần nhất")
    @GetMapping("/history")
    public List<HistoryEntry> history() {
        return service.recentHistory();
    }
}
