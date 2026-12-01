export default function ErrorAlert({ error, onDismiss }) {
  if (!error) return null;
  return (
    <div className="alert" role="alert">
      <div>
        <strong>{error.message}</strong>
        {error.details?.length > 0 && (
          <ul>
            {error.details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        )}
      </div>
      <button type="button" className="alert__close" onClick={onDismiss} aria-label="Đóng thông báo lỗi">
        ×
      </button>
    </div>
  );
}
