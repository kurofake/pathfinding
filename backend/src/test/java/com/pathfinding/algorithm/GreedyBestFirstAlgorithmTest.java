package com.pathfinding.algorithm;

import com.pathfinding.model.Grid;
import com.pathfinding.model.Movement;
import com.pathfinding.model.SearchResult;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class GreedyBestFirstAlgorithmTest extends AbstractAlgorithmTest {

    private final GreedyBestFirstAlgorithm greedy = new GreedyBestFirstAlgorithm();

    @Override
    protected PathfindingAlgorithm algorithm() {
        return greedy;
    }

    @Test
    void typeIsGreedy() {
        assertThat(greedy.type()).isEqualTo(AlgorithmType.GREEDY);
    }

    @Test
    void visitsFewerCellsThanDijkstraOnOpenGrid() {
        Grid grid = GridFixtures.parse(
                "S.........",
                "..........",
                "..........",
                "..........",
                ".........E");

        SearchResult greedyResult = greedy.search(grid, Movement.FOUR);
        SearchResult dijkstraResult = new DijkstraAlgorithm().search(grid, Movement.FOUR);

        assertThat(greedyResult.visited().size()).isLessThan(dijkstraResult.visited().size());
    }

    @Test
    void canReturnSuboptimalPath() {
        // Greedy bị kéo lên phía trên vì gần đích hơn theo Manhattan, trong khi lối dưới mới ngắn
        Grid grid = GridFixtures.parse(
                ".....##",
                ".##...#",
                "S#.#.#E",
                ".#.#.#.",
                ".......");

        SearchResult greedyResult = greedy.search(grid, Movement.FOUR);
        SearchResult optimal = new DijkstraAlgorithm().search(grid, Movement.FOUR);

        assertValidPath(grid, greedyResult, Movement.FOUR);
        assertThat(optimal.cost()).isEqualTo(10.0);
        assertThat(greedyResult.cost()).isEqualTo(14.0);
    }
}
