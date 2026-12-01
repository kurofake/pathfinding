package com.pathfinding.algorithm;

import com.pathfinding.model.Grid;
import com.pathfinding.model.Movement;
import com.pathfinding.model.Point;
import com.pathfinding.model.SearchResult;
import org.springframework.stereotype.Component;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

/**
 * Tìm kiếm theo chiều sâu: luôn tìm ra đường nếu có, nhưng thường không ngắn nhất.
 * Dùng stack tường minh thay cho đệ quy để không tràn stack trên lưới lớn.
 */
@Component
public class DfsAlgorithm implements PathfindingAlgorithm {

    @Override
    public AlgorithmType type() {
        return AlgorithmType.DFS;
    }

    @Override
    public SearchResult search(Grid grid, Movement movement) {
        Point start = grid.start();
        Point end = grid.end();
        Map<Point, Point> parent = new HashMap<>();
        Set<Point> done = new HashSet<>();
        List<Point> visited = new ArrayList<>();
        Deque<Point> stack = new ArrayDeque<>();

        stack.push(start);
        parent.put(start, null);

        while (!stack.isEmpty()) {
            Point current = stack.pop();
            if (!done.add(current)) {
                continue;
            }
            visited.add(current);
            if (current.equals(end)) {
                return new SearchResult(PathUtils.reconstruct(parent, start, end), visited);
            }
            List<Point> neighbors = grid.neighbors(current, movement);
            // Đẩy ngược để hướng đầu tiên (lên trên) được duyệt trước
            for (int i = neighbors.size() - 1; i >= 0; i--) {
                Point next = neighbors.get(i);
                if (!done.contains(next)) {
                    parent.put(next, current);
                    stack.push(next);
                }
            }
        }
        return new SearchResult(List.of(), visited);
    }
}
