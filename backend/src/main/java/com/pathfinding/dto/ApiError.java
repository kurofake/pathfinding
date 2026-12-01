package com.pathfinding.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Thông tin lỗi trả về cho client")
public class ApiError {

    private Instant timestamp;
    private int status;

    @Schema(example = "Dữ liệu không hợp lệ")
    private String message;

    @Schema(description = "Danh sách lỗi chi tiết")
    private List<String> errors;
}
