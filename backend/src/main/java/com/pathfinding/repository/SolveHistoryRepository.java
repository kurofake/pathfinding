package com.pathfinding.repository;

import com.pathfinding.entity.SolveHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SolveHistoryRepository extends JpaRepository<SolveHistory, Long> {

    List<SolveHistory> findTop20ByOrderByCreatedAtDescIdDesc();
}
