import { useTheme } from "../context/ThemeContext";
import Icon from "./Icon";

export default function ThemeToggle({ className = "icon-btn" }) {
  const { theme, toggle } = useTheme();
  const dark = theme === "dark";
  return (
    <button
      className={className}
      onClick={toggle}
      title={dark ? "Mode terang" : "Mode gelap"}
      aria-label="Ganti tema"
    >
      <Icon name={dark ? "sun" : "moon"} size={19} />
    </button>
  );
}
