package com.pathfinding.exception;

import com.pathfinding.algorithm.AlgorithmType;

public class AlgorithmNotFoundException extends RuntimeException {

    public AlgorithmNotFoundException(AlgorithmType type) {
        super("Chưa có cài đặt cho thuật toán " + type);
    }
}
