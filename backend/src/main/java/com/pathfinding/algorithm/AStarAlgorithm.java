package com.pathfinding.algorithm;

import com.pathfinding.model.Movement;
import com.pathfinding.model.Point;
import org.springframework.stereotype.Component;

/**
 * A*: f = g + h, với h là Manhattan (4 hướng) hoặc Octile (8 hướng).
 * Cả hai heuristic đều chấp nhận được nên đường tìm ra luôn ngắn nhất.
 */
@Component
public class AStarAlgorithm extends BestFirstSearch {

    @Override
    public AlgorithmType type() {
        return AlgorithmType.A_STAR;
    }

    @Override
    protected double priority(double g, double h) {
        return g + h;
    }

    @Override
    protected double heuristic(Point from, Point to, Movement movement) {
        return Heuristics.forMovement(movement, from, to);
    }
}
