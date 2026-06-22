export default function DangerBanner({ show, onClose }) {
  if (!show) return null;

  return (
    <div className="danger-banner">
      <span>⚠️ BAHAYA GAS TERDETEKSI!</span>
      <button className="danger-banner__close" onClick={onClose}>
        ✕
      </button>
    </div>
  );
}
