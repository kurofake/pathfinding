package com.pathfinding.dto;

import com.pathfinding.algorithm.AlgorithmType;
import com.pathfinding.entity.SolveHistory;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class HistoryEntry {

    private Long id;
    private AlgorithmType algorithm;
    private int rows;
    private int cols;
    private int directions;
    private boolean found;
    private double pathLength;
    private int visitedCount;
    private double executionTimeMs;
    private Instant createdAt;

    public static HistoryEntry from(SolveHistory entity) {
        return HistoryEntry.builder()
                .id(entity.getId())
                .algorithm(entity.getAlgorithm())
                .rows(entity.getGridRows())
                .cols(entity.getGridCols())
                .directions(entity.getDirections())
                .found(entity.isFound())
                .pathLength(entity.getPathLength())
                .visitedCount(entity.getVisitedCount())
                .executionTimeMs(entity.getExecutionTimeMs())
                .createdAt(entity.getCreatedAt())
                .build();
    }
}
