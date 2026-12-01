package com.pathfinding.service;

import com.pathfinding.algorithm.AlgorithmType;
import com.pathfinding.dto.GridRequest;
import com.pathfinding.dto.PointDto;
import com.pathfinding.dto.SolveRequest;

import java.util.List;

public final class RequestFixtures {

    private RequestFixtures() {
    }

    /** Lưới 3x4 có một đường duy nhất qua cột 2. */
    public static List<List<Integer>> simpleGrid() {
        return List.of(
                List.of(0, 0, 0, 0),
                List.of(1, 1, 0, 1),
                List.of(0, 0, 0, 0));
    }

    public static GridRequest gridRequest(List<List<Integer>> grid, int sr, int sc, int er, int ec, int directions) {
        return new GridRequest(grid, new PointDto(sr, sc), new PointDto(er, ec), directions);
    }

    public static SolveRequest solveRequest(AlgorithmType type) {
        SolveRequest request = new SolveRequest();
        request.setGrid(simpleGrid());
        request.setStart(new PointDto(0, 0));
        request.setEnd(new PointDto(2, 0));
        request.setDirections(4);
        request.setAlgorithm(type);
        return request;
    }
}
