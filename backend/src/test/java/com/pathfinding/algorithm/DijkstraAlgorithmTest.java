package com.pathfinding.algorithm;

import com.pathfinding.model.Movement;
import com.pathfinding.model.SearchResult;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

class DijkstraAlgorithmTest extends AbstractAlgorithmTest {

    private final DijkstraAlgorithm dijkstra = new DijkstraAlgorithm();

    @Override
    protected PathfindingAlgorithm algorithm() {
        return dijkstra;
    }

    @Test
    void typeIsDijkstra() {
        assertThat(dijkstra.type()).isEqualTo(AlgorithmType.DIJKSTRA);
    }

    @Test
    void findsShortestPathWithFourDirections() {
        SearchResult result = run(Movement.FOUR,
                "...S.....",
                ".#######.",
                "....E....");

        assertThat(result.cost()).isEqualTo(9.0);
    }

    @Test
    void findsMinimumCostWithDiagonals() {
        // Đi chéo 3 bước rồi thẳng 2 bước: 3√2 + 2
        SearchResult result = run(Movement.EIGHT,
                "S.....",
                "......",
                "......",
                ".....E");

        assertThat(result.cost()).isCloseTo(3 * Math.sqrt(2) + 2, within(1e-9));
    }

    @Test
    void visitsEveryReachableCellBeforeFarTarget() {
        SearchResult result = run(Movement.FOUR,
                "S..",
                "...",
                "..E");

        // Đích ở xa nhất nên Dijkstra phải duyệt toàn bộ lưới
        assertThat(result.visited()).hasSize(9);
    }
}
