package com.pathfinding.algorithm;

import com.pathfinding.model.Point;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;

final class PathUtils {

    private PathUtils() {
    }

    /** Lần ngược bảng cha từ đích về điểm đầu để dựng đường đi. */
    static List<Point> reconstruct(Map<Point, Point> parent, Point start, Point end) {
        List<Point> path = new ArrayList<>();
        Point current = end;
        while (current != null) {
            path.add(current);
            if (current.equals(start)) {
                break;
            }
            current = parent.get(current);
        }
        Collections.reverse(path);
        return path;
    }
}
