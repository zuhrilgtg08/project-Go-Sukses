export default function ModeToggle({ mode, onToggle }) {
  const isAuto = mode === "AUTO";

  return (
    <div className="mode-toggle">
      <span className="mode-toggle__label">Mode</span>
      <div className="mode-toggle__group">
        <button
          className={`mode-toggle__btn ${isAuto ? "mode-toggle__btn--active" : ""}`}
          onClick={() => { if (!isAuto) onToggle("AUTO"); }}
        >
          AUTO
        </button>
        <button
          className={`mode-toggle__btn ${!isAuto ? "mode-toggle__btn--active" : ""}`}
          onClick={() => { if (isAuto) onToggle("MANUAL"); }}
        >
          MANUAL
        </button>
      </div>
    </div>
  );
}
