import Icon from "./Icon";
import { LEVEL_LABEL } from "../lib/thresholds";

// Header halaman: judul + subjudul + slot aksi di kanan
export function PageHead({ title, subtitle, children }) {
  return (
    <div className="page-head">
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle && <p className="page-sub">{subtitle}</p>}
      </div>
      {children && <div className="head-actions">{children}</div>}
    </div>
  );
}

// Indikator koneksi broker MQTT
export function ConnBadge({ connected }) {
  return (
    <span className={"conn " + (connected ? "ok" : "off")}>
      <span className="dot" />
      {connected ? "Broker terhubung" : "Broker terputus"}
    </span>
  );
}

// Pill status (aman/waspada/bahaya)
export function StatusPill({ level }) {
  return (
    <span className={"pill " + level}>
      <span className="dot" />
      {LEVEL_LABEL[level] || level}
    </span>
  );
}

// Kartu KPI seperti pada mockup
export function StatCard({ title, value, unit, badgeColor, icon, foot, footColor }) {
  return (
    <div className="card kpi">
      <div className="kpi-title">{title}</div>
      <div className="kpi-body">
        <div>
          <span className="kpi-value">{value}</span>
          {unit && <span className="kpi-unit">{unit}</span>}
        </div>
        <div className="kpi-badge" style={{ background: badgeColor }}>
          <Icon name={icon} size={28} />
        </div>
      </div>
      {foot && (
        <div className="kpi-foot" style={{ color: footColor || "var(--ink-soft)" }}>
          {foot}
        </div>
      )}
    </div>
  );
}
