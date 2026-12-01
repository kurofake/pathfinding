const ITEMS = [
  { kind: 'start', label: 'Điểm đầu' },
  { kind: 'end', label: 'Điểm đích' },
  { kind: 'wall', label: 'Tường' },
  { kind: 'visited', label: 'Đã duyệt' },
  { kind: 'current', label: 'Đang duyệt' },
  { kind: 'path', label: 'Đường đi' },
];

export default function Legend() {
  return (
    <ul className="legend" aria-label="Chú thích màu">
      {ITEMS.map((item) => (
        <li key={item.kind}>
          <span className={`legend__swatch cell--${item.kind}`} aria-hidden="true" />
          {item.label}
        </li>
      ))}
    </ul>
  );
}
