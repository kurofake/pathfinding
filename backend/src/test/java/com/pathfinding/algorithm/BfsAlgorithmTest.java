package com.pathfinding.algorithm;

import com.pathfinding.model.Movement;
import com.pathfinding.model.SearchResult;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class BfsAlgorithmTest extends AbstractAlgorithmTest {

    private final BfsAlgorithm bfs = new BfsAlgorithm();

    @Override
    protected PathfindingAlgorithm algorithm() {
        return bfs;
    }

    @Test
    void typeIsBfs() {
        assertThat(bfs.type()).isEqualTo(AlgorithmType.BFS);
    }

    @Test
    void choosesShorterOfTwoRoutes() {
        // Vòng trái: 9 bước, vòng phải: 11 bước
        SearchResult result = run(Movement.FOUR,
                "...S.....",
                ".#######.",
                "....E....");

        assertThat(result.steps()).isEqualTo(9);
    }

    @Test
    void minimisesStepsWithEightDirections() {
        SearchResult result = run(Movement.EIGHT,
                "S....",
                ".....",
                ".....",
                "....E");

        // Với 8 hướng, số bước tối thiểu là max(dr, dc)
        assertThat(result.steps()).isEqualTo(4);
    }
}
