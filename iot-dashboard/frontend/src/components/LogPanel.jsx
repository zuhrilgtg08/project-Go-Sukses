export default function LogPanel({ logs }) {
  return (
    <div className="log-panel">
      <h2 className="log-panel__title">Monitoring Logs</h2>
      <div className="log-panel__list">
        {logs.length === 0 && (
          <p className="log-panel__empty">No logs yet...</p>
        )}
        {logs.map((log, index) => (
          <div
            key={index}
            className={`log-item ${log.status === "BAHAYA" ? "log-item--danger" : ""}`}
          >
            <div className="log-item__header">
              <span className="log-item__time">[{log.time}]</span>
              <span
                className={`log-item__status ${log.status === "BAHAYA" ? "log-item__status--danger" : "log-item__status--safe"}`}
              >
                <span className="log-item__dot" />
                {log.status}
              </span>
            </div>
            <div className="log-item__grid">
              <div className="log-item__sensor">
                <span className="log-item__sensor-icon">🌡️</span>
                <span className="log-item__sensor-label">Temperature</span>
                <span className="log-item__sensor-value" style={{ color: "#ff6b6b" }}>
                  {log.temp} °C
                </span>
              </div>
              <div className="log-item__sensor">
                <span className="log-item__sensor-icon">💧</span>
                <span className="log-item__sensor-label">Humidity</span>
                <span className="log-item__sensor-value" style={{ color: "#4dabf7" }}>
                  {log.humidity} %
                </span>
              </div>
              <div className="log-item__sensor">
                <span className="log-item__sensor-icon">🌫️</span>
                <span className="log-item__sensor-label">CO</span>
                <span className="log-item__sensor-value" style={{ color: "#b197fc" }}>
                  {log.co} ppm
                </span>
              </div>
              <div className="log-item__sensor">
                <span className="log-item__sensor-icon">☁️</span>
                <span className="log-item__sensor-label">CO2</span>
                <span className="log-item__sensor-value" style={{ color: "#69db7c" }}>
                  {log.co2} ppm
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
