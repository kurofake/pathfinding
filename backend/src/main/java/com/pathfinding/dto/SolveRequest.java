package com.pathfinding.dto;

import com.pathfinding.algorithm.AlgorithmType;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

@Data
@NoArgsConstructor
@EqualsAndHashCode(callSuper = true)
@ToString(callSuper = true)
public class SolveRequest extends GridRequest {

    @NotNull(message = "Chưa chọn thuật toán")
    @Schema(example = "A_STAR")
    private AlgorithmType algorithm;
}
