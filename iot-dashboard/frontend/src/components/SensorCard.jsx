export default function SensorCard({ title, value, unit, values, accentColor, children }) {
  return (
    <div className="sensor-card" style={{ "--accent": accentColor }}>
      <div className="sensor-card__header">
        <h3 className="sensor-card__title">{title}</h3>
      </div>
      {values ? (
        <div className="sensor-card__values">
          {values.map((v, i) => (
            <div key={i} className="sensor-card__value-item" style={{ color: v.color || accentColor }}>
              {v.value}
              <span className="sensor-card__unit">{v.unit}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="sensor-card__value">
          {value} <span className="sensor-card__unit">{unit}</span>
        </div>
      )}
      <div className="sensor-card__chart">{children}</div>
    </div>
  );
}
