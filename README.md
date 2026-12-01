# Pathfinding Visualizer

Ứng dụng web trực quan hóa các thuật toán tìm đường trên ma trận. Người dùng tự vẽ tường, chọn điểm đầu/đích (hoặc dán ma trận dạng text), chọn thuật toán và xem từng bước thuật toán duyệt lưới, rồi so sánh hiệu quả giữa các thuật toán.

- **Frontend**: React 19 + Vite, JavaScript, CSS thuần
- **Backend**: Java 21, Spring Boot 3.5 (Web, Validation, Data JPA), H2, Lombok, springdoc-openapi
- **Test**: JUnit 5, Mockito, MockMvc (backend); Vitest + React Testing Library (frontend)

## Tính năng

- Nhập số hàng/cột (2–100), bấm hoặc kéo chuột để vẽ/xóa tường, kéo thả điểm đầu và điểm đích.
- Dán ma trận dạng text (`0` trống, `1` tường, `S` điểm đầu, `E` điểm đích) hoặc xuất lưới hiện tại ra text.
- 5 thuật toán: BFS, DFS, Dijkstra, A* (heuristic Manhattan cho 4 hướng, Octile cho 8 hướng), Greedy Best-First.
- Di chuyển 4 hướng hoặc 8 hướng (đi chéo tốn √2, không cho cắt góc giữa hai bức tường).
- Hoạt ảnh từng bước: chạy, tạm dừng, bước kế, tua về đầu, hiện ngay kết quả, chỉnh tốc độ.
- So sánh mọi thuật toán trên cùng ma trận: độ dài, số bước, số ô duyệt, thời gian; tô nổi bật giá trị tốt nhất và xem lại hoạt ảnh của từng thuật toán.
- Tạo ma trận ngẫu nhiên (ưu tiên có lời giải), xóa tường, đặt lại.
- Validate ở cả frontend và backend, thông báo lỗi tiếng Việt cụ thể (ví dụ: "Hàng 2 có 3 ô, trong khi các hàng phải có 4 ô").
- Giao diện responsive, chế độ sáng/tối (nhớ lựa chọn, mặc định theo hệ điều hành), hỗ trợ bàn phím và trình đọc màn hình.
- Lưu lịch sử 20 lần chạy gần nhất vào H2.

### Phím tắt trên lưới

| Phím | Tác dụng |
| --- | --- |
| Mũi tên, Home, End | Di chuyển giữa các ô |
| Enter / Space | Dùng công cụ đang chọn tại ô |
| S | Đặt điểm bắt đầu |
| E | Đặt điểm đích |
| W | Bật/tắt tường |

## Cách chạy

### Cách 1: Docker Compose

Yêu cầu Docker Desktop (hoặc Docker Engine + Compose v2).

```bash
docker compose up --build
```

- Giao diện: http://localhost:3000
- API: http://localhost:8080/api/pathfinding
- Swagger UI: http://localhost:8080/swagger-ui.html

Trong container, nginx phục vụ frontend và chuyển tiếp `/api` sang backend nên trình duyệt chỉ gọi cùng origin.

### Cách 2: Chạy riêng từng phần khi phát triển

Yêu cầu: JDK 21 trở lên, Node.js 20 trở lên. Không cần cài Maven vì đã có Maven Wrapper.

**Backend**

```bash
cd backend
./mvnw spring-boot:run        # Windows: mvnw.cmd spring-boot:run
```

Backend chạy ở cổng `8080`.

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

Mở http://localhost:5173. Vite proxy `/api` sang `http://localhost:8080` (đổi bằng biến môi trường `VITE_PROXY_TARGET`). Nếu muốn frontend gọi thẳng một backend khác, đặt `VITE_API_BASE_URL` khi build.

### Chạy test

```bash
cd backend && ./mvnw test
cd frontend && npm test
```

> Trên Windows, nếu Vitest báo `Cannot read properties of undefined (reading 'config')`, hãy kiểm tra terminal đang mở thư mục với ổ đĩa viết hoa (`C:\...` chứ không phải `c:\...`). Vitest có thể nạp hai lần cùng một module khi chữ hoa/thường của ổ đĩa không khớp.

### Biến môi trường backend

| Biến | Mặc định | Ý nghĩa |
| --- | --- | --- |
| `PORT` | `8080` | Cổng HTTP |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://localhost:4173,http://localhost:3000` | Các origin được gọi API |
| `DB_URL` | `jdbc:h2:mem:pathfinding;DB_CLOSE_DELAY=-1` | Đổi sang `jdbc:h2:file:./data/pathfinding` để giữ lịch sử sau khi tắt |
| `H2_CONSOLE` | `false` | Bật H2 console tại `/h2-console` |

## API

Tài liệu đầy đủ ở Swagger UI (`/swagger-ui.html`) hoặc OpenAPI JSON (`/v3/api-docs`).

### `POST /api/pathfinding/solve`

Chạy một thuật toán.

```json
{
  "grid": [[0, 0, 0, 0],
           [1, 1, 0, 1],
           [0, 0, 0, 0]],
  "start": { "row": 0, "col": 0 },
  "end": { "row": 2, "col": 0 },
  "algorithm": "A_STAR",
  "directions": 4
}
```

- `grid`: ma trận chữ nhật, `0` là ô trống, `1` là tường, tối đa 100×100.
- `algorithm`: `BFS` | `DFS` | `DIJKSTRA` | `A_STAR` | `GREEDY` (không phân biệt hoa thường).
- `directions`: `4` hoặc `8` (mặc định `4`).

Phản hồi:

```json
{
  "algorithm": "A_STAR",
  "algorithmName": "A*",
  "found": true,
  "path": [{ "row": 0, "col": 0 }, { "row": 0, "col": 1 }, "..."],
  "visited": [{ "row": 0, "col": 0 }, "..."],
  "pathLength": 6.0,
  "pathSteps": 6,
  "visitedCount": 9,
  "executionTimeMs": 0.0412
}
```

- `visited`: các ô đã duyệt theo đúng thứ tự, dùng cho hoạt ảnh.
- `pathLength`: tổng chi phí (đi chéo tính √2); `pathSteps`: số bước di chuyển.
- Không có đường đi vẫn trả `200` với `found: false` và `path` rỗng.

### `POST /api/pathfinding/compare`

Body giống `solve` nhưng không cần `algorithm`. Trả về `{ "results": [ ... ] }`, mỗi phần tử có cấu trúc như phản hồi của `solve`, theo thứ tự BFS, DFS, Dijkstra, A*, Greedy.

### `GET /api/pathfinding/algorithms`

Danh sách thuật toán: `[{ "id": "BFS", "name": "Breadth-First Search" }, ...]`.

### `GET /api/pathfinding/history`

20 lần chạy gần nhất (thuật toán, kích thước lưới, số hướng, kết quả, độ dài, số ô duyệt, thời gian).

### Lỗi

Mọi lỗi trả về cùng một định dạng:

```json
{
  "timestamp": "2026-12-01T06:00:00Z",
  "status": 400,
  "message": "Ma trận không hợp lệ",
  "errors": [
    "Hàng 2 có 3 ô, trong khi các hàng phải có 4 ô",
    "Điểm đích không được đặt trên tường"
  ]
}
```

| Mã | Khi nào |
| --- | --- |
| 400 | Thiếu trường, JSON sai, thuật toán không tồn tại, ma trận không hợp lệ |
| 415 | Không gửi `Content-Type: application/json` |
| 500 | Lỗi không mong muốn phía máy chủ |

## Cấu trúc thư mục

```
pathfinding/
├── backend/
│   ├── pom.xml, mvnw, Dockerfile
│   └── src/
│       ├── main/java/com/pathfinding/
│       │   ├── algorithm/    # Strategy PathfindingAlgorithm + BFS, DFS, Dijkstra, A*, Greedy, heuristic
│       │   ├── config/       # CORS, OpenAPI
│       │   ├── controller/   # PathfindingController (REST)
│       │   ├── dto/          # Request/response, ApiError
│       │   ├── entity/       # SolveHistory (JPA)
│       │   ├── exception/    # GlobalExceptionHandler (@RestControllerAdvice), exception riêng
│       │   ├── model/        # Grid, Point, Movement, SearchResult
│       │   ├── repository/   # SolveHistoryRepository
│       │   └── service/      # PathfindingService, GridValidator
│       ├── main/resources/application.yml
│       └── test/java/...     # Test thuật toán, validator, service (Mockito), controller (MockMvc), tích hợp
├── frontend/
│   ├── package.json, vite.config.js, Dockerfile, nginx.conf
│   └── src/
│       ├── api/              # Gọi REST API, chuẩn hóa lỗi
│       ├── components/       # Grid, Cell, ControlPanel, AlgorithmSelector, AnimationControls,
│       │                     # ComparisonTable, MatrixInput, ResultSummary, Legend, ThemeToggle, ErrorAlert
│       ├── hooks/            # useGridReducer, useAnimation, useTheme
│       ├── utils/            # Xử lý ma trận: parse text, validate, sinh ngẫu nhiên
│       ├── App.jsx, main.jsx, index.css
│       └── **/*.test.js(x)   # Test Vitest + React Testing Library
├── docker-compose.yml
└── README.md
```

## Ghi chú thiết kế

- **Strategy pattern**: mỗi thuật toán là một bean cài `PathfindingAlgorithm`. `PathfindingService` nhận danh sách bean và tra theo `AlgorithmType`, nên thêm thuật toán mới chỉ cần thêm một lớp.
- Dijkstra, A* và Greedy dùng chung lớp `BestFirstSearch` (hàng đợi ưu tiên, lazy deletion), chỉ khác hàm độ ưu tiên: `g`, `g + h` và `h`.
- Thứ tự duyệt hàng xóm cố định và hàng đợi ưu tiên phá hòa theo thứ tự thêm vào, nên cùng một input luôn cho cùng kết quả.
- Lưới lớn (100×100) vẫn mượt vì `Cell` được memo và lưới dùng event delegation thay vì gắn handler cho từng ô.
