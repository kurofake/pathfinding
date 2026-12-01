package com.pathfinding.exception;

import lombok.Getter;

import java.util.List;

/**
 * Ma trận đầu vào không hợp lệ. Gom toàn bộ lỗi để người dùng sửa một lần.
 */
@Getter
public class InvalidGridException extends RuntimeException {

    private final List<String> errors;

    public InvalidGridException(List<String> errors) {
        super(String.join("; ", errors));
        this.errors = List.copyOf(errors);
    }
}
