import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../hooks/useTheme";
import SensorCard from "./SensorCard";
import StatusBadge from "./StatusBadge";
import TempHumChart from "./TempHumChart";
import MQ7Chart from "./MQ7Chart";
import MQ135Chart from "./MQ135Chart";
import DangerBanner from "./DangerBanner";
import ModeToggle from "./ModeToggle";
import ControlsPanel from "./ControlsPanel";
import LogPanel from "./LogPanel";
import ThemeToggle from "./ThemeToggle";

export default function Dashboard({ data, tempHistory, humHistory, logs, publish, role, userName }) {
  const { logout } = useAuth();
  const [theme, toggleTheme] = useTheme();
  const [dismissed, setDismissed] = useState(false);

  const tempHumValues = [
    { value: data.temp, unit: "°C", color: "#ff6b6b" },
    { value: data.humidity, unit: "%", color: "#4dabf7" },
  ];

  return (
    <div className="dashboard">
      <DangerBanner
        show={data.status === "BAHAYA" && !dismissed}
        onClose={() => setDismissed(true)}
      />

      <div className="dashboard__header">
        <div>
          <h1 className="dashboard__title">IoT Air Monitoring</h1>
          <span className="dashboard__user">{userName}</span>
        </div>
        <div className="dashboard__header-right">
          <StatusBadge data={data} />
          {role === "operator" && (
            <ModeToggle mode={data.mode} onToggle={(mode) => publish("iot/control/mode", mode)} />
          )}
          <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
          <button className="dashboard__logout" onClick={logout}>
            Logout
          </button>
        </div>
      </div>

      <div className="dashboard__grid">
        <SensorCard title="Temperature & Humidity" values={tempHumValues} accentColor="#ff6b6b">
          <TempHumChart tempData={tempHistory} humData={humHistory} />
        </SensorCard>

        <SensorCard title="MQ7 (Carbon Monoxide)" value={data.co} unit="CO" accentColor="#b197fc">
          <MQ7Chart value={data.co} />
        </SensorCard>

        <SensorCard title="MQ135 (Air Quality)" value={data.co2} unit="ppm" accentColor="#69db7c">
          <MQ135Chart value={data.co2} />
        </SensorCard>
      </div>

      {role === "operator" && <ControlsPanel publish={publish} />}

      <LogPanel logs={logs} />
    </div>
  );
}
