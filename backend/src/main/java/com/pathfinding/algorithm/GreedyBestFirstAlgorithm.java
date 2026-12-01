package com.pathfinding.algorithm;

import com.pathfinding.model.Movement;
import com.pathfinding.model.Point;
import org.springframework.stereotype.Component;

/**
 * Greedy Best-First: chỉ nhìn heuristic nên thường duyệt rất ít ô,
 * đổi lại không đảm bảo đường ngắn nhất.
 */
@Component
public class GreedyBestFirstAlgorithm extends BestFirstSearch {

    @Override
    public AlgorithmType type() {
        return AlgorithmType.GREEDY;
    }

    @Override
    protected double priority(double g, double h) {
        return h;
    }

    @Override
    protected double heuristic(Point from, Point to, Movement movement) {
        return Heuristics.forMovement(movement, from, to);
    }
}
