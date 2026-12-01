package com.pathfinding.service;

import com.pathfinding.algorithm.AStarAlgorithm;
import com.pathfinding.algorithm.AlgorithmType;
import com.pathfinding.algorithm.BfsAlgorithm;
import com.pathfinding.algorithm.DfsAlgorithm;
import com.pathfinding.algorithm.DijkstraAlgorithm;
import com.pathfinding.algorithm.GreedyBestFirstAlgorithm;
import com.pathfinding.algorithm.PathfindingAlgorithm;
import com.pathfinding.dto.CompareResponse;
import com.pathfinding.dto.HistoryEntry;
import com.pathfinding.dto.PointDto;
import com.pathfinding.dto.SolveRequest;
import com.pathfinding.dto.SolveResponse;
import com.pathfinding.entity.SolveHistory;
import com.pathfinding.exception.AlgorithmNotFoundException;
import com.pathfinding.exception.InvalidGridException;
import com.pathfinding.model.Grid;
import com.pathfinding.model.Movement;
import com.pathfinding.model.Point;
import com.pathfinding.model.SearchResult;
import com.pathfinding.repository.SolveHistoryRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.List;

import static com.pathfinding.service.RequestFixtures.gridRequest;
import static com.pathfinding.service.RequestFixtures.simpleGrid;
import static com.pathfinding.service.RequestFixtures.solveRequest;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PathfindingServiceTest {

    @Mock
    private SolveHistoryRepository repository;

    @Mock
    private PathfindingAlgorithm mockAlgorithm;

    private PathfindingService realService() {
        return new PathfindingService(
                List.of(new BfsAlgorithm(), new DfsAlgorithm(), new DijkstraAlgorithm(),
                        new AStarAlgorithm(), new GreedyBestFirstAlgorithm()),
                new GridValidator(), repository);
    }

    @Test
    void solveDelegatesToSelectedStrategyAndMapsResult() {
        when(mockAlgorithm.type()).thenReturn(AlgorithmType.BFS);
        List<Point> path = List.of(new Point(0, 0), new Point(1, 1));
        List<Point> visited = List.of(new Point(0, 0), new Point(0, 1), new Point(1, 1));
        when(mockAlgorithm.search(any(Grid.class), eq(Movement.EIGHT)))
                .thenReturn(new SearchResult(path, visited));
        PathfindingService service = new PathfindingService(List.of(mockAlgorithm), new GridValidator(), repository);

        SolveRequest request = solveRequest(AlgorithmType.BFS);
        request.setGrid(List.of(List.of(0, 0), List.of(0, 0)));
        request.setEnd(new PointDto(1, 1));
        request.setDirections(8);
        SolveResponse response = service.solve(request);

        assertThat(response.getAlgorithm()).isEqualTo(AlgorithmType.BFS);
        assertThat(response.getAlgorithmName()).isEqualTo("Breadth-First Search");
        assertThat(response.isFound()).isTrue();
        assertThat(response.getPath()).containsExactly(new PointDto(0, 0), new PointDto(1, 1));
        assertThat(response.getVisitedCount()).isEqualTo(3);
        assertThat(response.getPathSteps()).isEqualTo(1);
        assertThat(response.getPathLength()).isEqualTo(1.414);
        assertThat(response.getExecutionTimeMs()).isGreaterThanOrEqualTo(0);
    }

    @Test
    void solveSavesHistory() {
        realService().solve(solveRequest(AlgorithmType.A_STAR));

        ArgumentCaptor<SolveHistory> captor = ArgumentCaptor.forClass(SolveHistory.class);
        verify(repository).save(captor.capture());
        SolveHistory saved = captor.getValue();
        assertThat(saved.getAlgorithm()).isEqualTo(AlgorithmType.A_STAR);
        assertThat(saved.getGridRows()).isEqualTo(3);
        assertThat(saved.getGridCols()).isEqualTo(4);
        assertThat(saved.getDirections()).isEqualTo(4);
        assertThat(saved.isFound()).isTrue();
        assertThat(saved.getPathLength()).isEqualTo(6.0);
    }

    @Test
    void solveWithRealAlgorithmFindsPathThroughGap() {
        SolveResponse response = realService().solve(solveRequest(AlgorithmType.DIJKSTRA));

        assertThat(response.getPath()).containsExactly(
                new PointDto(0, 0), new PointDto(0, 1), new PointDto(0, 2),
                new PointDto(1, 2),
                new PointDto(2, 2), new PointDto(2, 1), new PointDto(2, 0));
    }

    @Test
    void invalidGridIsRejectedBeforeRunningAlgorithm() {
        when(mockAlgorithm.type()).thenReturn(AlgorithmType.BFS);
        PathfindingService service = new PathfindingService(List.of(mockAlgorithm), new GridValidator(), repository);
        SolveRequest request = solveRequest(AlgorithmType.BFS);
        request.setStart(new PointDto(1, 0));

        assertThatThrownBy(() -> service.solve(request)).isInstanceOf(InvalidGridException.class);
        verify(mockAlgorithm, never()).search(any(), any());
        verify(repository, never()).save(any());
    }

    @Test
    void missingStrategyRaisesError() {
        when(mockAlgorithm.type()).thenReturn(AlgorithmType.BFS);
        PathfindingService service = new PathfindingService(List.of(mockAlgorithm), new GridValidator(), repository);

        assertThatThrownBy(() -> service.solve(solveRequest(AlgorithmType.DFS)))
                .isInstanceOf(AlgorithmNotFoundException.class);
    }

    @Test
    void compareRunsEveryAlgorithmInEnumOrder() {
        CompareResponse response = realService().compare(gridRequest(simpleGrid(), 0, 0, 2, 3, 4));

        assertThat(response.getResults()).extracting(SolveResponse::getAlgorithm)
                .containsExactly(AlgorithmType.values());
        assertThat(response.getResults()).allMatch(SolveResponse::isFound);
        verify(repository, times(5)).save(any());
    }

    @Test
    void optimalAlgorithmsAgreeOnPathLength() {
        CompareResponse response = realService().compare(gridRequest(simpleGrid(), 0, 0, 2, 3, 8));

        double dijkstra = response.getResults().get(2).getPathLength();
        double aStar = response.getResults().get(3).getPathLength();
        assertThat(aStar).isEqualTo(dijkstra);
    }

    @Test
    void availableAlgorithmsListsRegisteredStrategies() {
        assertThat(realService().availableAlgorithms()).hasSize(5)
                .first().satisfies(info -> assertThat(info.id()).isEqualTo(AlgorithmType.BFS));
    }

    @Test
    void recentHistoryMapsEntities() {
        SolveHistory entity = SolveHistory.builder()
                .id(7L).algorithm(AlgorithmType.GREEDY).gridRows(10).gridCols(20)
                .directions(8).found(false).pathLength(0).visitedCount(42)
                .executionTimeMs(0.5).createdAt(Instant.parse("2026-01-01T00:00:00Z"))
                .build();
        when(repository.findTop20ByOrderByCreatedAtDescIdDesc()).thenReturn(List.of(entity));

        List<HistoryEntry> history = realService().recentHistory();

        assertThat(history).singleElement().satisfies(entry -> {
            assertThat(entry.getId()).isEqualTo(7L);
            assertThat(entry.getAlgorithm()).isEqualTo(AlgorithmType.GREEDY);
            assertThat(entry.getRows()).isEqualTo(10);
            assertThat(entry.getCols()).isEqualTo(20);
            assertThat(entry.getVisitedCount()).isEqualTo(42);
        });
    }
}
