package com.pathfinding.model;

import com.pathfinding.algorithm.GridFixtures;
import com.pathfinding.algorithm.Heuristics;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.within;

class GridTest {

    @Test
    void fourDirectionNeighboursSkipWallsAndBorders() {
        Grid grid = GridFixtures.parse(
                "S#.",
                "...",
                "..E");

        assertThat(grid.neighbors(new Point(0, 0), Movement.FOUR))
                .containsExactly(new Point(1, 0));
    }

    @Test
    void eightDirectionNeighboursIncludeDiagonals() {
        Grid grid = GridFixtures.parse(
                "...",
                ".S.",
                "..E");

        assertThat(grid.neighbors(new Point(1, 1), Movement.EIGHT)).hasSize(8);
    }

    @Test
    void diagonalBlockedWhenAdjacentSideIsWall() {
        Grid grid = GridFixtures.parse(
                "S#",
                ".E");

        assertThat(grid.neighbors(new Point(0, 0), Movement.EIGHT))
                .containsExactly(new Point(1, 0));
    }

    @Test
    void stepCostIsSqrtTwoForDiagonal() {
        assertThat(Grid.stepCost(new Point(0, 0), new Point(0, 1))).isEqualTo(1.0);
        assertThat(Grid.stepCost(new Point(0, 0), new Point(1, 1))).isCloseTo(Math.sqrt(2), within(1e-12));
    }

    @Test
    void constructorCopiesWalls() {
        boolean[][] walls = {{false, false}};
        Grid grid = new Grid(walls, new Point(0, 0), new Point(0, 1));
        walls[0][1] = true;

        assertThat(grid.isWall(0, 1)).isFalse();
    }

    @Test
    void movementFromDirections() {
        assertThat(Movement.fromDirections(4)).isEqualTo(Movement.FOUR);
        assertThat(Movement.fromDirections(8)).isEqualTo(Movement.EIGHT);
        assertThatThrownBy(() -> Movement.fromDirections(6)).isInstanceOf(IllegalArgumentException.class);
    }

    @Test
    void heuristics() {
        Point a = new Point(0, 0);
        Point b = new Point(3, 5);
        assertThat(Heuristics.manhattan(a, b)).isEqualTo(8.0);
        assertThat(Heuristics.octile(a, b)).isCloseTo(5 + 3 * (Math.sqrt(2) - 1), within(1e-12));
    }
}
