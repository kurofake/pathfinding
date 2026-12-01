package com.pathfinding.algorithm;

import com.pathfinding.model.Grid;
import com.pathfinding.model.Movement;
import com.pathfinding.model.Point;

/**
 * Các hàm ước lượng khoảng cách tới đích.
 */
public final class Heuristics {

    private Heuristics() {
    }

    public static double manhattan(Point a, Point b) {
        return Math.abs(a.row() - b.row()) + Math.abs(a.col() - b.col());
    }

    /** Khoảng cách chính xác trên lưới 8 hướng không vật cản, chi phí chéo √2. */
    public static double octile(Point a, Point b) {
        int dr = Math.abs(a.row() - b.row());
        int dc = Math.abs(a.col() - b.col());
        return Math.max(dr, dc) + (Grid.DIAGONAL_COST - 1) * Math.min(dr, dc);
    }

    /** Chọn heuristic chấp nhận được (admissible) theo kiểu di chuyển. */
    public static double forMovement(Movement movement, Point a, Point b) {
        return movement == Movement.EIGHT ? octile(a, b) : manhattan(a, b);
    }
}
