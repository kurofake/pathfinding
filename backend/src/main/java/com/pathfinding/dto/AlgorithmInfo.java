package com.pathfinding.dto;

import com.pathfinding.algorithm.AlgorithmType;

public record AlgorithmInfo(AlgorithmType id, String name) {

    public static AlgorithmInfo from(AlgorithmType type) {
        return new AlgorithmInfo(type, type.displayName());
    }
}
