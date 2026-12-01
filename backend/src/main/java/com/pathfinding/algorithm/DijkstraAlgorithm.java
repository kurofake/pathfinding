package com.pathfinding.algorithm;

import org.springframework.stereotype.Component;

/**
 * Dijkstra: mở rộng theo chi phí đã đi, đảm bảo đường ngắn nhất kể cả khi đi chéo.
 */
@Component
public class DijkstraAlgorithm extends BestFirstSearch {

    @Override
    public AlgorithmType type() {
        return AlgorithmType.DIJKSTRA;
    }

    @Override
    protected double priority(double g, double h) {
        return g;
    }
}
