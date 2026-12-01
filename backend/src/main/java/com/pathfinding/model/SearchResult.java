package com.pathfinding.model;

import java.util.List;

/**
 * Kết quả thô của một lần tìm kiếm.
 *
 * @param path    các ô trên đường đi từ đầu đến đích (rỗng nếu không tìm thấy)
 * @param visited các ô đã được duyệt (lấy ra khỏi hàng đợi) theo đúng thứ tự
 */
public record SearchResult(List<Point> path, List<Point> visited) {

    public boolean found() {
        return !path.isEmpty();
    }

    /** Tổng chi phí đường đi (đi chéo tính √2). */
    public double cost() {
        double total = 0;
        for (int i = 1; i < path.size(); i++) {
            total += Grid.stepCost(path.get(i - 1), path.get(i));
        }
        return total;
    }

    /** Số bước di chuyển (số ô trên đường đi trừ 1). */
    public int steps() {
        return Math.max(0, path.size() - 1);
    }
}
