import { useState } from "react";

export default function ControlsPanel({ publish }) {
  const [fanOn, setFanOn] = useState(false);
  const [buzzerOn, setBuzzerOn] = useState(false);
  const [ledState, setLedState] = useState("OFF");

  const toggleFan = () => {
    const next = !fanOn;
    setFanOn(next);
    publish("iot/control/fan", next ? "ON" : "OFF");
  };

  const toggleBuzzer = () => {
    const next = !buzzerOn;
    setBuzzerOn(next);
    publish("iot/control/buzzer", next ? "ON" : "OFF");
  };

  const setLED = (state) => {
    setLedState(state);
    publish("iot/control/led", state);
  };

  return (
    <div className="controls-panel">
      <h2 className="controls-panel__title">Controls</h2>
      <div className="controls-panel__grid">
        {/* Relay Fan */}
        <div className="control-card">
          <div className="control-card__icon">🌀</div>
          <h3 className="control-card__title">Relay Fan</h3>
          <div
            className={`toggle ${fanOn ? "toggle--on" : ""}`}
            onClick={toggleFan}
          >
            <div className="toggle__track">
              <div className="toggle__thumb" />
            </div>
          </div>
          <span className="control-card__state">{fanOn ? "ON" : "OFF"}</span>
        </div>

        {/* Buzzer */}
        <div className="control-card">
          <div className="control-card__icon">🔔</div>
          <h3 className="control-card__title">Buzzer</h3>
          <div
            className={`toggle ${buzzerOn ? "toggle--on" : ""}`}
            onClick={toggleBuzzer}
          >
            <div className="toggle__track">
              <div className="toggle__thumb" />
            </div>
          </div>
          <span className="control-card__state">{buzzerOn ? "ON" : "OFF"}</span>
        </div>

        {/* LED */}
        <div className="control-card">
          <div className="control-card__icon">💡</div>
          <h3 className="control-card__title">LED</h3>
          <div className="segmented-toggle">
            {["OFF", "RED", "GREEN"].map((s) => (
              <button
                key={s}
                className={`segmented-toggle__btn ${ledState === s ? "segmented-toggle__btn--active" : ""}`}
                data-led={s}
                onClick={() => setLED(s)}
              >
                {s === "RED" ? "🔴 " : s === "GREEN" ? "🟢 " : ""}{s}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
