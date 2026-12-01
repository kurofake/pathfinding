package com.pathfinding.algorithm;

import com.pathfinding.model.Grid;
import com.pathfinding.model.Movement;
import com.pathfinding.model.Point;
import com.pathfinding.model.SearchResult;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class DfsAlgorithmTest extends AbstractAlgorithmTest {

    private final DfsAlgorithm dfs = new DfsAlgorithm();

    @Override
    protected PathfindingAlgorithm algorithm() {
        return dfs;
    }

    @Test
    void typeIsDfs() {
        assertThat(dfs.type()).isEqualTo(AlgorithmType.DFS);
    }

    @Test
    void exploresUpwardFirstThenGoesDeep() {
        // Thứ tự hướng là lên, phải, xuống, trái nên DFS đi hết sang phải trước khi xuống
        SearchResult result = run(Movement.FOUR,
                "S...",
                "....",
                "E...");

        assertThat(result.visited().subList(0, 4)).containsExactly(
                new Point(0, 0), new Point(0, 1), new Point(0, 2), new Point(0, 3));
    }

    @Test
    void mayReturnLongerPathThanOptimal() {
        Grid grid = GridFixtures.parse(
                "S...",
                "....",
                "E...");
        SearchResult result = dfs.search(grid, Movement.FOUR);

        assertValidPath(grid, result, Movement.FOUR);
        assertThat(result.steps()).isGreaterThan(2);
    }

    @Test
    void handlesLargeOpenGridWithoutStackOverflow() {
        String[] lines = new String[100];
        String row = ".".repeat(100);
        for (int i = 0; i < 100; i++) {
            lines[i] = row;
        }
        lines[0] = "S" + row.substring(1);
        lines[99] = row.substring(1) + "E";

        SearchResult result = run(Movement.FOUR, lines);

        assertThat(result.found()).isTrue();
    }
}
