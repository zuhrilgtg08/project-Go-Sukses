export default function ThemeToggle({ theme, toggleTheme }) {
  const isDark = theme === "dark";

  return (
    <div className="theme-toggle" onClick={toggleTheme} title={isDark ? "Switch to Light" : "Switch to Dark"}>
      <span className="theme-toggle__icon">{isDark ? "🌙" : "☀️"}</span>
      <div className={`theme-toggle__switch ${isDark ? "theme-toggle__switch--dark" : ""}`}>
        <div className="theme-toggle__track">
          <div className="theme-toggle__thumb" />
        </div>
      </div>
    </div>
  );
}
