package com.pathfinding.dto;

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
@Schema(description = "Kết quả chạy mọi thuật toán trên cùng một ma trận")
public class CompareResponse {

    private List<SolveResponse> results;
}
