export default function StatusBadge({ data }) {
  const statusClass = data.status?.toLowerCase() || "unknown";

  return (
    <div className="status-badges">
      <div className={`status-badge status-badge--${statusClass}`}>
        <span className="status-badge__dot" />
        <span>{data.status || "N/A"}</span>
      </div>
      <div className="status-badge status-badge--mode">
        Mode: {data.mode || "N/A"}
      </div>
    </div>
  );
}
