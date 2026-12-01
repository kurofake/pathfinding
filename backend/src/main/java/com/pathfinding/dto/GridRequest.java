package com.pathfinding.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * Phần chung của request: ma trận, điểm đầu, điểm đích và số hướng đi.
 * Ràng buộc phụ thuộc lẫn nhau (kích thước, ô trong biên...) được kiểm ở GridValidator.
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
public class GridRequest {

    @NotEmpty(message = "Ma trận không được để trống")
    @Schema(description = "Ma trận: 0 là ô trống, 1 là tường",
            example = "[[0,0,0,0],[1,1,0,1],[0,0,0,0]]")
    private List<List<Integer>> grid;

    @NotNull(message = "Chưa chọn điểm bắt đầu")
    @Valid
    private PointDto start;

    @NotNull(message = "Chưa chọn điểm đích")
    @Valid
    private PointDto end;

    @NotNull(message = "Thiếu số hướng di chuyển")
    @Schema(description = "Số hướng di chuyển: 4 hoặc 8", example = "4", allowableValues = {"4", "8"})
    private Integer directions = 4;
}
