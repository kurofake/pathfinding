package com.pathfinding.model;

import java.util.ArrayList;
import java.util.List;

/**
 * Lưới bất biến gồm tường, điểm đầu và điểm đích.
 * Lưới được giả định đã hợp lệ (đã validate ở tầng service trước khi tạo).
 */
public final class Grid {

    /** Chi phí đi chéo, dùng chung cho thuật toán và heuristic. */
    public static final double DIAGONAL_COST = Math.sqrt(2);

    private static final int[][] STRAIGHT = {{-1, 0}, {0, 1}, {1, 0}, {0, -1}};
    private static final int[][] DIAGONAL = {{-1, 1}, {1, 1}, {1, -1}, {-1, -1}};

    private final boolean[][] walls;
    private final int rows;
    private final int cols;
    private final Point start;
    private final Point end;

    public Grid(boolean[][] walls, Point start, Point end) {
        this.rows = walls.length;
        this.cols = rows == 0 ? 0 : walls[0].length;
        this.walls = new boolean[rows][];
        for (int r = 0; r < rows; r++) {
            this.walls[r] = walls[r].clone();
        }
        this.start = start;
        this.end = end;
    }

    public int rows() {
        return rows;
    }

    public int cols() {
        return cols;
    }

    public Point start() {
        return start;
    }

    public Point end() {
        return end;
    }

    public boolean inBounds(int row, int col) {
        return row >= 0 && row < rows && col >= 0 && col < cols;
    }

    public boolean isWall(int row, int col) {
        return walls[row][col];
    }

    public boolean isWalkable(int row, int col) {
        return inBounds(row, col) && !walls[row][col];
    }

    /**
     * Trả về các ô lân cận đi được, theo thứ tự cố định để kết quả có tính tất định.
     * Với 8 hướng, không cho đi chéo "cắt góc" khi một trong hai ô kề cạnh là tường,
     * vì không thể lách qua khe giữa hai bức tường chạm góc.
     */
    public List<Point> neighbors(Point p, Movement movement) {
        List<Point> result = new ArrayList<>(8);
        for (int[] d : STRAIGHT) {
            int r = p.row() + d[0];
            int c = p.col() + d[1];
            if (isWalkable(r, c)) {
                result.add(new Point(r, c));
            }
        }
        if (movement == Movement.EIGHT) {
            for (int[] d : DIAGONAL) {
                int r = p.row() + d[0];
                int c = p.col() + d[1];
                if (isWalkable(r, c)
                        && isWalkable(r, p.col())
                        && isWalkable(p.row(), c)) {
                    result.add(new Point(r, c));
                }
            }
        }
        return result;
    }

    /** Chi phí đi từ a sang ô kề b: 1 nếu thẳng, √2 nếu chéo. */
    public static double stepCost(Point a, Point b) {
        return (a.row() != b.row() && a.col() != b.col()) ? DIAGONAL_COST : 1.0;
    }
}
