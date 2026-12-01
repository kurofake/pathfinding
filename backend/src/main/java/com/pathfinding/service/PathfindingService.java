package com.pathfinding.service;

import com.pathfinding.algorithm.AlgorithmType;
import com.pathfinding.algorithm.PathfindingAlgorithm;
import com.pathfinding.dto.AlgorithmInfo;
import com.pathfinding.dto.CompareResponse;
import com.pathfinding.dto.GridRequest;
import com.pathfinding.dto.HistoryEntry;
import com.pathfinding.dto.PointDto;
import com.pathfinding.dto.SolveRequest;
import com.pathfinding.dto.SolveResponse;
import com.pathfinding.entity.SolveHistory;
import com.pathfinding.exception.AlgorithmNotFoundException;
import com.pathfinding.model.Grid;
import com.pathfinding.model.Movement;
import com.pathfinding.model.SearchResult;
import com.pathfinding.repository.SolveHistoryRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;

/**
 * Điều phối: validate đầu vào, chọn thuật toán theo Strategy, đo thời gian và lưu lịch sử.
 */
@Slf4j
@Service
public class PathfindingService {

    private final Map<AlgorithmType, PathfindingAlgorithm> algorithms = new EnumMap<>(AlgorithmType.class);
    private final GridValidator validator;
    private final SolveHistoryRepository historyRepository;

    public PathfindingService(List<PathfindingAlgorithm> algorithms,
                              GridValidator validator,
                              SolveHistoryRepository historyRepository) {
        for (PathfindingAlgorithm algorithm : algorithms) {
            this.algorithms.put(algorithm.type(), algorithm);
        }
        this.validator = validator;
        this.historyRepository = historyRepository;
    }

    public List<AlgorithmInfo> availableAlgorithms() {
        return Arrays.stream(AlgorithmType.values())
                .filter(algorithms::containsKey)
                .map(AlgorithmInfo::from)
                .toList();
    }

    @Transactional
    public SolveResponse solve(SolveRequest request) {
        Grid grid = validator.toGrid(request);
        Movement movement = validator.toMovement(request);
        SolveResponse response = run(find(request.getAlgorithm()), grid, movement);
        saveHistory(response, grid, movement);
        return response;
    }

    @Transactional
    public CompareResponse compare(GridRequest request) {
        Grid grid = validator.toGrid(request);
        Movement movement = validator.toMovement(request);
        List<SolveResponse> results = new ArrayList<>();
        for (AlgorithmType type : AlgorithmType.values()) {
            PathfindingAlgorithm algorithm = algorithms.get(type);
            if (algorithm != null) {
                SolveResponse response = run(algorithm, grid, movement);
                results.add(response);
                saveHistory(response, grid, movement);
            }
        }
        return CompareResponse.builder().results(results).build();
    }

    @Transactional(readOnly = true)
    public List<HistoryEntry> recentHistory() {
        return historyRepository.findTop20ByOrderByCreatedAtDescIdDesc().stream()
                .map(HistoryEntry::from)
                .toList();
    }

    private PathfindingAlgorithm find(AlgorithmType type) {
        PathfindingAlgorithm algorithm = algorithms.get(type);
        if (algorithm == null) {
            throw new AlgorithmNotFoundException(type);
        }
        return algorithm;
    }

    private SolveResponse run(PathfindingAlgorithm algorithm, Grid grid, Movement movement) {
        long startedAt = System.nanoTime();
        SearchResult result = algorithm.search(grid, movement);
        double elapsedMs = (System.nanoTime() - startedAt) / 1_000_000.0;

        log.debug("{} trên lưới {}x{}: tìm thấy={}, duyệt {} ô trong {} ms",
                algorithm.type(), grid.rows(), grid.cols(), result.found(), result.visited().size(), elapsedMs);

        return SolveResponse.builder()
                .algorithm(algorithm.type())
                .algorithmName(algorithm.type().displayName())
                .found(result.found())
                .path(result.path().stream().map(PointDto::from).toList())
                .visited(result.visited().stream().map(PointDto::from).toList())
                .pathLength(round(result.cost(), 3))
                .pathSteps(result.steps())
                .visitedCount(result.visited().size())
                .executionTimeMs(round(elapsedMs, 4))
                .build();
    }

    private void saveHistory(SolveResponse response, Grid grid, Movement movement) {
        historyRepository.save(SolveHistory.builder()
                .algorithm(response.getAlgorithm())
                .gridRows(grid.rows())
                .gridCols(grid.cols())
                .directions(movement.directions())
                .found(response.isFound())
                .pathLength(response.getPathLength())
                .visitedCount(response.getVisitedCount())
                .executionTimeMs(response.getExecutionTimeMs())
                .build());
    }

    private static double round(double value, int decimals) {
        double factor = Math.pow(10, decimals);
        return Math.round(value * factor) / factor;
    }
}
