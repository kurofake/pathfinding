package com.pathfinding.model;

/**
 * Kiểu di chuyển: 4 hướng (lên/xuống/trái/phải) hoặc 8 hướng (thêm đường chéo).
 */
public enum Movement {
    FOUR(4),
    EIGHT(8);

    private final int directions;

    Movement(int directions) {
        this.directions = directions;
    }

    public int directions() {
        return directions;
    }

    /**
     * Chuyển số hướng (4 hoặc 8) thành enum.
     *
     * @throws IllegalArgumentException nếu số hướng không hợp lệ
     */
    public static Movement fromDirections(int directions) {
        for (Movement movement : values()) {
            if (movement.directions == directions) {
                return movement;
            }
        }
        throw new IllegalArgumentException("Số hướng di chuyển chỉ được là 4 hoặc 8");
    }
}
