package com.pathfinding.service;

import com.pathfinding.exception.InvalidGridException;
import com.pathfinding.model.Grid;
import com.pathfinding.model.Movement;
import com.pathfinding.model.Point;
import org.junit.jupiter.api.Test;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;

import static com.pathfinding.service.RequestFixtures.gridRequest;
import static com.pathfinding.service.RequestFixtures.simpleGrid;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class GridValidatorTest {

    private final GridValidator validator = new GridValidator();

    @Test
    void buildsGridFromValidRequest() {
        Grid grid = validator.toGrid(gridRequest(simpleGrid(), 0, 0, 2, 3, 4));

        assertThat(grid.rows()).isEqualTo(3);
        assertThat(grid.cols()).isEqualTo(4);
        assertThat(grid.isWall(1, 0)).isTrue();
        assertThat(grid.isWall(1, 2)).isFalse();
        assertThat(grid.start()).isEqualTo(new Point(0, 0));
        assertThat(grid.end()).isEqualTo(new Point(2, 3));
    }

    @Test
    void convertsDirectionsToMovement() {
        assertThat(validator.toMovement(gridRequest(simpleGrid(), 0, 0, 2, 3, 8))).isEqualTo(Movement.EIGHT);
    }

    @Test
    void rejectsJaggedRows() {
        List<List<Integer>> grid = List.of(List.of(0, 0, 0), List.of(0, 0));

        assertThatThrownBy(() -> validator.toGrid(gridRequest(grid, 0, 0, 0, 2, 4)))
                .isInstanceOf(InvalidGridException.class)
                .satisfies(ex -> assertThat(((InvalidGridException) ex).getErrors())
                        .containsExactly("Hàng 2 có 2 ô, trong khi các hàng phải có 3 ô"));
    }

    @Test
    void rejectsValuesOtherThanZeroAndOne() {
        List<List<Integer>> grid = List.of(List.of(0, 2), List.of(0, 0));

        assertThatThrownBy(() -> validator.toGrid(gridRequest(grid, 0, 0, 1, 1, 4)))
                .hasMessageContaining("Ô (1, 2) chỉ được là 0 (trống) hoặc 1 (tường)");
    }

    @Test
    void rejectsNullCell() {
        List<Integer> row = new ArrayList<>(Arrays.asList(0, null));
        List<List<Integer>> grid = List.of(row, List.of(0, 0));

        assertThatThrownBy(() -> validator.toGrid(gridRequest(grid, 0, 0, 1, 1, 4)))
                .hasMessageContaining("Ô (1, 2)");
    }

    @Test
    void rejectsTooManyRows() {
        List<List<Integer>> grid = Collections.nCopies(101, List.of(0, 0));

        assertThatThrownBy(() -> validator.toGrid(gridRequest(grid, 0, 0, 0, 1, 4)))
                .hasMessageContaining("Số hàng tối đa là 100");
    }

    @Test
    void rejectsTooManyColumns() {
        List<List<Integer>> grid = List.of(Collections.nCopies(101, 0));

        assertThatThrownBy(() -> validator.toGrid(gridRequest(grid, 0, 0, 0, 1, 4)))
                .hasMessageContaining("Số cột tối đa là 100");
    }

    @Test
    void rejectsSingleCellGrid() {
        assertThatThrownBy(() -> validator.toGrid(gridRequest(List.of(List.of(0)), 0, 0, 0, 0, 4)))
                .hasMessageContaining("ít nhất 2 ô");
    }

    @Test
    void rejectsEmptyFirstRow() {
        assertThatThrownBy(() -> validator.toGrid(gridRequest(List.of(List.of()), 0, 0, 0, 0, 4)))
                .hasMessageContaining("Hàng đầu tiên không có ô nào");
    }

    @Test
    void rejectsEndpointsOutsideGrid() {
        assertThatThrownBy(() -> validator.toGrid(gridRequest(simpleGrid(), 5, 0, 0, 9, 4)))
                .isInstanceOf(InvalidGridException.class)
                .satisfies(ex -> assertThat(((InvalidGridException) ex).getErrors()).containsExactly(
                        "Điểm bắt đầu (5, 0) nằm ngoài ma trận 3x4",
                        "Điểm đích (0, 9) nằm ngoài ma trận 3x4"));
    }

    @Test
    void rejectsEndpointOnWall() {
        assertThatThrownBy(() -> validator.toGrid(gridRequest(simpleGrid(), 1, 0, 2, 3, 4)))
                .hasMessageContaining("Điểm bắt đầu không được đặt trên tường");
    }

    @Test
    void rejectsSameStartAndEnd() {
        assertThatThrownBy(() -> validator.toGrid(gridRequest(simpleGrid(), 0, 0, 0, 0, 4)))
                .hasMessageContaining("Điểm bắt đầu và điểm đích phải khác nhau");
    }

    @Test
    void rejectsUnsupportedDirections() {
        assertThatThrownBy(() -> validator.toGrid(gridRequest(simpleGrid(), 0, 0, 2, 3, 6)))
                .hasMessageContaining("Số hướng di chuyển chỉ được là 4 hoặc 8");
    }

    @Test
    void collectsSeveralErrorsAtOnce() {
        List<List<Integer>> grid = List.of(List.of(0, 5), List.of(0, 0));

        assertThatThrownBy(() -> validator.toGrid(gridRequest(grid, 0, 0, 0, 0, 3)))
                .isInstanceOf(InvalidGridException.class)
                .satisfies(ex -> assertThat(((InvalidGridException) ex).getErrors()).hasSize(3));
    }
}
