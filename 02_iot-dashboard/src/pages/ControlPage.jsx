import { useState } from "react";
import { useMqtt } from "../context/MqttContext";
import { TOPICS } from "../lib/config";
import { PageHead, ConnBadge } from "../components/Ui";
import Icon from "../components/Icon";

export default function ControlPage() {
  const { publish, mode, connected } = useMqtt();
  const [fan, setFan] = useState(false);
  const [buzzer, setBuzzer] = useState(false);
  const [led, setLed] = useState("OFF");

  const manual = mode === "MANUAL";

  const setMode = (mm) => publish(TOPICS.ctrlMode, mm);

  const toggleFan = () => {
    if (!manual) return;
    const next = !fan;
    setFan(next);
    publish(TOPICS.ctrlFan, next ? "ON" : "OFF");
  };

  const toggleBuzzer = () => {
    if (!manual) return;
    const next = !buzzer;
    setBuzzer(next);
    publish(TOPICS.ctrlBuzzer, next ? "ON" : "OFF");
  };

  const setLedColor = (color) => {
    if (!manual) return;
    setLed(color);
    publish(TOPICS.ctrlLed, color);
  };

  const ledColors = [
    { key: "GREEN", label: "Hijau", color: "#27ae60" },
    { key: "YELLOW", label: "Kuning", color: "#e8a200" },
    { key: "RED", label: "Merah", color: "#e23d3d" },
    { key: "OFF", label: "Mati", color: "#93a1ad" },
  ];

  return (
    <>
      <PageHead
        title="Kontrol Aktuator"
        subtitle="Kendalikan kipas, buzzer, dan LED indikator perangkat ESP32"
      >
        <ConnBadge connected={connected} />
      </PageHead>

      {/* Mode */}
      <div className="card" style={{ marginBottom: 22 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 14,
          }}
        >
          <div>
            <h3 className="card-title" style={{ margin: 0 }}>
              Mode Operasi
            </h3>
            <p style={{ color: "var(--ink-soft)", margin: "6px 0 0", fontSize: 14 }}>
              Mode <b>AUTO</b>: perangkat menentukan aktuator otomatis. Mode{" "}
              <b>MANUAL</b>: kontrol penuh dari dashboard.
            </p>
          </div>
          <div className="mode-seg">
            <button
              className={mode === "AUTO" ? "active" : ""}
              onClick={() => setMode("AUTO")}
            >
              AUTO
            </button>
            <button
              className={mode === "MANUAL" ? "active" : ""}
              onClick={() => setMode("MANUAL")}
            >
              MANUAL
            </button>
          </div>
        </div>
      </div>

      {!manual && (
        <div className="banner waspada">
          <Icon name="alert" size={20} />
          <span>
            Mode saat ini <b>AUTO</b>. Aktifkan mode <b>MANUAL</b> untuk
            mengontrol aktuator secara langsung.
          </span>
        </div>
      )}

      <div className="grid-2">
        {/* Aktuator on/off */}
        <div className="card">
          <h3 className="card-title">Aktuator</h3>

          <div className="control-row" style={{ opacity: manual ? 1 : 0.5 }}>
            <div className="control-label">
              <div className="control-ic" style={{ background: "#6dcfd6" }}>
                <Icon name="fan" size={22} />
              </div>
              <div>
                <div style={{ fontWeight: 700 }}>Kipas / Ventilasi</div>
                <div style={{ fontSize: 13, color: "var(--muted)" }}>
                  Relay — {fan ? "Menyala" : "Mati"}
                </div>
              </div>
            </div>
            <button
              className={"switch" + (fan ? " on" : "")}
              onClick={toggleFan}
              disabled={!manual}
            />
          </div>

          <div className="control-row" style={{ opacity: manual ? 1 : 0.5 }}>
            <div className="control-label">
              <div className="control-ic" style={{ background: "#ef5b25" }}>
                <Icon name="bell" size={20} />
              </div>
              <div>
                <div style={{ fontWeight: 700 }}>Buzzer Alarm</div>
                <div style={{ fontSize: 13, color: "var(--muted)" }}>
                  {buzzer ? "Menyala" : "Mati"}
                </div>
              </div>
            </div>
            <button
              className={"switch" + (buzzer ? " on" : "")}
              onClick={toggleBuzzer}
              disabled={!manual}
            />
          </div>
        </div>

        {/* LED indikator */}
        <div className="card">
          <h3 className="card-title">LED Indikator</h3>
          <div
            style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 18 }}
          >
            <div
              className="control-ic"
              style={{
                background:
                  ledColors.find((c) => c.key === led)?.color || "#93a1ad",
                width: 56,
                height: 56,
              }}
            >
              <Icon name="led" size={26} />
            </div>
            <div>
              <div style={{ fontWeight: 700 }}>Status LED</div>
              <div style={{ fontSize: 13, color: "var(--muted)" }}>
                {ledColors.find((c) => c.key === led)?.label}
              </div>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            {ledColors.map((c) => (
              <button
                key={c.key}
                className={"btn" + (led === c.key ? " btn-primary" : "")}
                style={{ justifyContent: "center" }}
                onClick={() => setLedColor(c.key)}
                disabled={!manual}
              >
                <span
                  className="dot"
                  style={{ background: c.color, width: 11, height: 11 }}
                />
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
