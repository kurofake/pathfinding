package com.pathfinding.algorithm;

import com.pathfinding.model.Grid;
import com.pathfinding.model.Movement;
import com.pathfinding.model.Point;
import com.pathfinding.model.SearchResult;
import org.springframework.stereotype.Component;

import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Queue;

/**
 * Tìm kiếm theo chiều rộng: đảm bảo ít bước nhất, không xét chi phí đi chéo.
 */
@Component
public class BfsAlgorithm implements PathfindingAlgorithm {

    @Override
    public AlgorithmType type() {
        return AlgorithmType.BFS;
    }

    @Override
    public SearchResult search(Grid grid, Movement movement) {
        Point start = grid.start();
        Point end = grid.end();
        Map<Point, Point> parent = new HashMap<>();
        List<Point> visited = new ArrayList<>();
        Queue<Point> queue = new ArrayDeque<>();

        queue.add(start);
        parent.put(start, null);

        while (!queue.isEmpty()) {
            Point current = queue.poll();
            visited.add(current);
            if (current.equals(end)) {
                return new SearchResult(PathUtils.reconstruct(parent, start, end), visited);
            }
            for (Point next : grid.neighbors(current, movement)) {
                if (!parent.containsKey(next)) {
                    parent.put(next, current);
                    queue.add(next);
                }
            }
        }
        return new SearchResult(List.of(), visited);
    }
}
