package com.pathfinding.service;

import com.pathfinding.dto.GridRequest;
import com.pathfinding.exception.InvalidGridException;
import com.pathfinding.model.Grid;
import com.pathfinding.model.Movement;
import com.pathfinding.model.Point;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

/**
 * Kiểm tra các ràng buộc mà Bean Validation không diễn đạt được
 * (ma trận chữ nhật, giá trị ô, điểm đầu/đích nằm trong lưới...) rồi dựng {@link Grid}.
 */
@Component
public class GridValidator {

    public static final int MAX_SIZE = 100;

    /**
     * @throws InvalidGridException kèm toàn bộ lỗi tìm được
     */
    public Grid toGrid(GridRequest request) {
        List<String> errors = new ArrayList<>();
        List<List<Integer>> cells = request.getGrid();

        int rows = cells.size();
        int cols = cells.get(0) == null ? 0 : cells.get(0).size();

        if (rows > MAX_SIZE) {
            errors.add("Số hàng tối đa là " + MAX_SIZE + " (hiện có " + rows + ")");
        }
        if (cols == 0) {
            errors.add("Hàng đầu tiên không có ô nào");
        } else if (cols > MAX_SIZE) {
            errors.add("Số cột tối đa là " + MAX_SIZE + " (hiện có " + cols + ")");
        }
        if (rows * cols < 2 && cols > 0) {
            errors.add("Ma trận cần ít nhất 2 ô để đặt điểm đầu và điểm đích");
        }
        if (!errors.isEmpty()) {
            throw new InvalidGridException(errors);
        }

        boolean[][] walls = new boolean[rows][cols];
        for (int r = 0; r < rows; r++) {
            List<Integer> row = cells.get(r);
            if (row == null || row.size() != cols) {
                int size = row == null ? 0 : row.size();
                errors.add("Hàng " + (r + 1) + " có " + size + " ô, trong khi các hàng phải có " + cols + " ô");
                continue;
            }
            for (int c = 0; c < cols; c++) {
                Integer value = row.get(c);
                if (value == null || (value != 0 && value != 1)) {
                    errors.add("Ô (" + (r + 1) + ", " + (c + 1) + ") chỉ được là 0 (trống) hoặc 1 (tường)");
                } else {
                    walls[r][c] = value == 1;
                }
            }
        }

        if (request.getDirections() != 4 && request.getDirections() != 8) {
            errors.add("Số hướng di chuyển chỉ được là 4 hoặc 8");
        }

        Point start = request.getStart().toPoint();
        Point end = request.getEnd().toPoint();
        checkEndpoint("Điểm bắt đầu", start, rows, cols, walls, errors);
        checkEndpoint("Điểm đích", end, rows, cols, walls, errors);
        if (start.equals(end)) {
            errors.add("Điểm bắt đầu và điểm đích phải khác nhau");
        }

        if (!errors.isEmpty()) {
            throw new InvalidGridException(errors);
        }
        return new Grid(walls, start, end);
    }

    public Movement toMovement(GridRequest request) {
        return Movement.fromDirections(request.getDirections());
    }

    private void checkEndpoint(String label, Point p, int rows, int cols, boolean[][] walls, List<String> errors) {
        if (p.row() >= rows || p.col() >= cols) {
            errors.add(label + " (" + p.row() + ", " + p.col() + ") nằm ngoài ma trận " + rows + "x" + cols);
        } else if (walls[p.row()][p.col()]) {
            errors.add(label + " không được đặt trên tường");
        }
    }
}
