package com.pathfinding.dto;

import com.pathfinding.algorithm.AlgorithmType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Kết quả chạy một thuật toán")
public class SolveResponse {

    private AlgorithmType algorithm;

    @Schema(example = "A*")
    private String algorithmName;

    @Schema(description = "Có tìm thấy đường đi hay không")
    private boolean found;

    @Schema(description = "Các ô trên đường đi, từ điểm đầu đến đích")
    private List<PointDto> path;

    @Schema(description = "Các ô đã duyệt theo đúng thứ tự")
    private List<PointDto> visited;

    @Schema(description = "Độ dài đường đi (đi chéo tính √2)", example = "7.0")
    private double pathLength;

    @Schema(description = "Số bước di chuyển", example = "7")
    private int pathSteps;

    @Schema(description = "Số ô đã duyệt", example = "18")
    private int visitedCount;

    @Schema(description = "Thời gian chạy thuật toán (ms)", example = "0.042")
    private double executionTimeMs;
}
