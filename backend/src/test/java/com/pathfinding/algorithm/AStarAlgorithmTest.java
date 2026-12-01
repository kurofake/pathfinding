package com.pathfinding.algorithm;

import com.pathfinding.model.Grid;
import com.pathfinding.model.Movement;
import com.pathfinding.model.SearchResult;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.within;

class AStarAlgorithmTest extends AbstractAlgorithmTest {

    private final AStarAlgorithm aStar = new AStarAlgorithm();
    private final DijkstraAlgorithm dijkstra = new DijkstraAlgorithm();

    @Override
    protected PathfindingAlgorithm algorithm() {
        return aStar;
    }

    @Test
    void typeIsAStar() {
        assertThat(aStar.type()).isEqualTo(AlgorithmType.A_STAR);
    }

    @ParameterizedTest
    @EnumSource(Movement.class)
    void matchesDijkstraCostButVisitsNoMoreCells(Movement movement) {
        Grid grid = GridFixtures.parse(
                "S.........#.........",
                "..######..#..#####..",
                "..#....#..#..#......",
                "..#.##.#.....#.####.",
                "..#..#.#######.#....",
                "..##.#.........#.##.",
                ".....#####.#####..#E");

        SearchResult astarResult = aStar.search(grid, movement);
        SearchResult dijkstraResult = dijkstra.search(grid, movement);

        assertThat(astarResult.cost()).isCloseTo(dijkstraResult.cost(), within(1e-9));
        assertThat(astarResult.visited().size()).isLessThanOrEqualTo(dijkstraResult.visited().size());
    }

    @Test
    void goesStraightToTargetOnOpenGrid() {
        SearchResult result = run(Movement.FOUR,
                "..........",
                "S........E",
                "..........");

        // Heuristic Manhattan dẫn thẳng tới đích, không lan ra hai bên
        assertThat(result.visited()).hasSize(10);
        assertThat(result.cost()).isEqualTo(9.0);
    }

    @Test
    void findsMinimumCostWithOctileHeuristic() {
        SearchResult result = run(Movement.EIGHT,
                "S.....",
                "......",
                "......",
                ".....E");

        assertThat(result.cost()).isCloseTo(3 * Math.sqrt(2) + 2, within(1e-9));
    }
}
