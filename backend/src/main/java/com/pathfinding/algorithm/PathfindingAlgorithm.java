package com.pathfinding.algorithm;

import com.pathfinding.model.Grid;
import com.pathfinding.model.Movement;
import com.pathfinding.model.SearchResult;

/**
 * Strategy cho các thuật toán tìm đường. Mỗi cài đặt là một Spring bean,
 * service chọn cài đặt phù hợp theo {@link #type()}.
 */
public interface PathfindingAlgorithm {

    AlgorithmType type();

    /**
     * Tìm đường từ {@link Grid#start()} đến {@link Grid#end()}.
     * Cài đặt không được giữ trạng thái để dùng chung an toàn giữa các request.
     */
    SearchResult search(Grid grid, Movement movement);
}
