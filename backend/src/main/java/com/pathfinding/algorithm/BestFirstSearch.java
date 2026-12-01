package com.pathfinding.algorithm;

import com.pathfinding.model.Grid;
import com.pathfinding.model.Movement;
import com.pathfinding.model.Point;
import com.pathfinding.model.SearchResult;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.PriorityQueue;
import java.util.Set;

/**
 * Khung chung cho các thuật toán dùng hàng đợi ưu tiên (Dijkstra, A*, Greedy).
 * Lớp con chỉ cần quy định độ ưu tiên của một ô từ chi phí đã đi (g) và heuristic (h).
 */
abstract class BestFirstSearch implements PathfindingAlgorithm {

    /** seq dùng để phá hòa theo thứ tự thêm vào, giúp kết quả tất định. */
    private record Node(Point point, double priority, double h, long seq) {
    }

    private static final Comparator<Node> ORDER = Comparator
            .comparingDouble(Node::priority)
            .thenComparingDouble(Node::h)
            .thenComparingLong(Node::seq);

    /** Độ ưu tiên: giá trị càng nhỏ càng được lấy ra trước. */
    protected abstract double priority(double g, double h);

    /** Heuristic tới đích; mặc định 0 (Dijkstra). */
    protected double heuristic(Point from, Point to, Movement movement) {
        return 0;
    }

    @Override
    public SearchResult search(Grid grid, Movement movement) {
        Point start = grid.start();
        Point end = grid.end();
        Map<Point, Double> cost = new HashMap<>();
        Map<Point, Point> parent = new HashMap<>();
        Set<Point> closed = new HashSet<>();
        List<Point> visited = new ArrayList<>();
        PriorityQueue<Node> open = new PriorityQueue<>(ORDER);
        long seq = 0;

        cost.put(start, 0.0);
        parent.put(start, null);
        double startH = heuristic(start, end, movement);
        open.add(new Node(start, priority(0, startH), startH, seq++));

        while (!open.isEmpty()) {
            Point current = open.poll().point();
            // Một ô có thể nằm trong hàng đợi nhiều lần; chỉ xử lý lần đầu (lazy deletion)
            if (!closed.add(current)) {
                continue;
            }
            visited.add(current);
            if (current.equals(end)) {
                return new SearchResult(PathUtils.reconstruct(parent, start, end), visited);
            }
            double currentCost = cost.get(current);
            for (Point next : grid.neighbors(current, movement)) {
                if (closed.contains(next)) {
                    continue;
                }
                double newCost = currentCost + Grid.stepCost(current, next);
                Double known = cost.get(next);
                // Sai số nhỏ để tránh cập nhật vô ích do làm tròn số thực của √2
                if (known == null || newCost < known - 1e-9) {
                    cost.put(next, newCost);
                    parent.put(next, current);
                    double h = heuristic(next, end, movement);
                    open.add(new Node(next, priority(newCost, h), h, seq++));
                }
            }
        }
        return new SearchResult(List.of(), visited);
    }
}
