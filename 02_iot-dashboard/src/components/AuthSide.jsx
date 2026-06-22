import Icon from "./Icon";

const features = [
  "Monitoring suhu, kelembaban, CO & CO₂ real-time",
  "Kontrol kipas, buzzer & LED via MQTT",
  "Manajemen pengguna dengan role akses",
];

export default function AuthSide() {
  return (
    <div className="auth-side">
      <div>
        <div className="brand" style={{ padding: 0, marginBottom: 40 }}>
          <div className="brand-logo">
            <Icon name="humidity" size={24} />
          </div>
          <div>
            <div className="brand-name" style={{ color: "#fff" }}>
              AirDash
            </div>
            <div className="brand-sub" style={{ color: "#9fc4c1" }}>
              IoT Monitoring Udara
            </div>
          </div>
        </div>
        <h1>
          Pantau kualitas
          <br />
          udara secara cerdas.
        </h1>
        <p>
          Sistem monitoring & kontrol lingkungan berbasis ESP32. Data sensor
          langsung dari perangkat melalui protokol MQTT.
        </p>
      </div>

      <div>
        {features.map((f) => (
          <div className="auth-feature" key={f}>
            <span className="tick">
              <Icon name="dashboard" size={14} />
            </span>
            {f}
          </div>
        ))}
      </div>

      <div style={{ color: "#8fb6b3", fontSize: 13 }}>
        © 2026 AirDash — Projek GO SUKSES
      </div>
    </div>
  );
}
