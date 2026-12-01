package com.pathfinding.algorithm;

import com.pathfinding.model.Grid;
import com.pathfinding.model.Movement;
import com.pathfinding.model.Point;
import com.pathfinding.model.SearchResult;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.EnumSource;

import java.util.HashSet;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Các tính chất mọi thuật toán đều phải thỏa. Lớp con chỉ cần cung cấp thuật toán
 * và bổ sung test cho đặc điểm riêng.
 */
abstract class AbstractAlgorithmTest {

    protected abstract PathfindingAlgorithm algorithm();

    protected SearchResult run(Movement movement, String... lines) {
        return algorithm().search(GridFixtures.parse(lines), movement);
    }

    /** Đường đi phải liên tục, không qua tường, bắt đầu ở S và kết thúc ở E. */
    protected static void assertValidPath(Grid grid, SearchResult result, Movement movement) {
        List<Point> path = result.path();
        assertThat(path).isNotEmpty();
        assertThat(path.getFirst()).isEqualTo(grid.start());
        assertThat(path.getLast()).isEqualTo(grid.end());
        assertThat(new HashSet<>(path)).as("không đi lặp ô").hasSameSizeAs(path);
        for (int i = 1; i < path.size(); i++) {
            assertThat(grid.neighbors(path.get(i - 1), movement))
                    .as("bước %d phải là ô kề hợp lệ", i)
                    .contains(path.get(i));
        }
    }

    @ParameterizedTest
    @EnumSource(Movement.class)
    void findsValidPathAroundWalls(Movement movement) {
        Grid grid = GridFixtures.parse(
                "S..#....",
                ".#.#.##.",
                ".#...#..",
                ".####.#.",
                "......#E");
        SearchResult result = algorithm().search(grid, movement);

        assertThat(result.found()).isTrue();
        assertValidPath(grid, result, movement);
    }

    @ParameterizedTest
    @EnumSource(Movement.class)
    void returnsEmptyPathWhenTargetIsUnreachable(Movement movement) {
        SearchResult result = run(movement,
                "S.#..",
                "..#..",
                "###.E");

        assertThat(result.found()).isFalse();
        assertThat(result.path()).isEmpty();
        assertThat(result.cost()).isZero();
        // Duyệt hết vùng liên thông với S (4 ô) rồi dừng
        assertThat(result.visited()).hasSize(4);
    }

    @Test
    void visitedOrderStartsAtStartAndEndsAtTarget() {
        SearchResult result = run(Movement.FOUR,
                "S...",
                "....",
                "...E");

        assertThat(result.visited().getFirst()).isEqualTo(new Point(0, 0));
        assertThat(result.visited().getLast()).isEqualTo(new Point(2, 3));
        assertThat(new HashSet<>(result.visited())).as("mỗi ô chỉ duyệt một lần")
                .hasSameSizeAs(result.visited());
    }

    @Test
    void doesNotCutCornersBetweenDiagonalWalls() {
        SearchResult result = run(Movement.EIGHT,
                "S#",
                "#E");

        assertThat(result.found()).isFalse();
    }

    @Test
    void usesDiagonalWhenAllowed() {
        SearchResult result = run(Movement.EIGHT,
                "S..",
                "...",
                "..E");

        assertThat(result.found()).isTrue();
        assertThat(result.steps()).isLessThanOrEqualTo(4);
    }

    @Test
    void neighbouringStartAndEndGiveSingleStep() {
        SearchResult result = run(Movement.FOUR, "SE");

        assertThat(result.path()).containsExactly(new Point(0, 0), new Point(0, 1));
        assertThat(result.cost()).isEqualTo(1.0);
    }
}
