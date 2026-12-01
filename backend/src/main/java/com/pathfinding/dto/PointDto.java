package com.pathfinding.dto;

import com.pathfinding.model.Point;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "Tọa độ một ô (tính từ 0)")
public class PointDto {

    @NotNull(message = "Thiếu chỉ số hàng")
    @Min(value = 0, message = "Chỉ số hàng không được âm")
    @Schema(example = "0")
    private Integer row;

    @NotNull(message = "Thiếu chỉ số cột")
    @Min(value = 0, message = "Chỉ số cột không được âm")
    @Schema(example = "0")
    private Integer col;

    public static PointDto from(Point point) {
        return new PointDto(point.row(), point.col());
    }

    public Point toPoint() {
        return new Point(row, col);
    }
}
