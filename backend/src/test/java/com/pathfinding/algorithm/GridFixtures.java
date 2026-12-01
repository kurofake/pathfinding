package com.pathfinding.algorithm;

import com.pathfinding.model.Grid;
import com.pathfinding.model.Point;

/**
 * Dựng lưới từ chuỗi cho dễ đọc trong test: '.' trống, '#' tường, 'S' đầu, 'E' đích.
 */
public final class GridFixtures {

    private GridFixtures() {
    }

    public static Grid parse(String... lines) {
        boolean[][] walls = new boolean[lines.length][lines[0].length()];
        Point start = null;
        Point end = null;
        for (int r = 0; r < lines.length; r++) {
            for (int c = 0; c < lines[r].length(); c++) {
                char ch = lines[r].charAt(c);
                switch (ch) {
                    case '#' -> walls[r][c] = true;
                    case 'S' -> start = new Point(r, c);
                    case 'E' -> end = new Point(r, c);
                    default -> { }
                }
            }
        }
        return new Grid(walls, start, end);
    }
}
