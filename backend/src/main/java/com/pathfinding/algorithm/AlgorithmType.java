package com.pathfinding.algorithm;

/**
 * Các thuật toán được hỗ trợ, kèm tên hiển thị.
 */
public enum AlgorithmType {
    BFS("Breadth-First Search"),
    DFS("Depth-First Search"),
    DIJKSTRA("Dijkstra"),
    A_STAR("A*"),
    GREEDY("Greedy Best-First");

    private final String displayName;

    AlgorithmType(String displayName) {
        this.displayName = displayName;
    }

    public String displayName() {
        return displayName;
    }
}
