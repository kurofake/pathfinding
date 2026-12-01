package com.pathfinding.entity;

import com.pathfinding.algorithm.AlgorithmType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

/**
 * Một lần chạy thuật toán, chỉ lưu số liệu tóm tắt để bảng không phình to.
 */
@Entity
@Table(name = "solve_history")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SolveHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AlgorithmType algorithm;

    // Tránh tên "rows" vì là từ khóa trong H2
    private int gridRows;
    private int gridCols;
    private int directions;
    private boolean found;
    private double pathLength;
    private int visitedCount;
    private double executionTimeMs;

    @Column(nullable = false)
    private Instant createdAt;

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }
}
