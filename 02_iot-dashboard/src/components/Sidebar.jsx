import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ROLE_LABEL } from "../lib/auth";
import Icon from "./Icon";
import ThemeToggle from "./ThemeToggle";
import WeatherWidget from "./WeatherWidget";

const MAIN = [
  { to: "/dashboard", label: "Dashboard", icon: "dashboard", feature: "dashboard" },
  { to: "/monitoring", label: "Monitoring", icon: "monitoring", feature: "monitoring" },
  { to: "/riwayat", label: "Riwayat", icon: "clock", feature: "history" },
  { to: "/kontrol", label: "Kontrol", icon: "control", feature: "control" },
  { to: "/cuaca", label: "Pantau Cuaca", icon: "cloud", feature: "weather" },
];

const MANAGE = [
  { to: "/pengguna", label: "Pengguna", icon: "users", feature: "users" },
];

function initials(name = "") {
  return name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function Sidebar({ open }) {
  const { user, logout, can } = useAuth();

  const renderItem = (item) =>
    can(item.feature) ? (
      <NavLink
        key={item.to}
        to={item.to}
        className={({ isActive }) => "nav-item" + (isActive ? " active" : "")}
      >
        <Icon name={item.icon} size={20} />
        {item.label}
      </NavLink>
    ) : null;

  const showManage = MANAGE.some((m) => can(m.feature));

  return (
    <aside className={"sidebar" + (open ? " open" : "")}>
      <div className="brand">
        <div className="brand-logo">
          <Icon name="humidity" size={24} />
        </div>
        <div>
          <div className="brand-name">AirDash</div>
          <div className="brand-sub">IoT Monitoring Udara</div>
        </div>
      </div>

      <WeatherWidget />

      <div className="nav-section">MENU UTAMA</div>
      {MAIN.map(renderItem)}

      {showManage && (
        <>
          <div className="nav-section">MANAJEMEN</div>
          {MANAGE.map(renderItem)}
        </>
      )}

      <div className="sidebar-foot">
        <div className="avatar">{initials(user?.name)}</div>
        <div style={{ minWidth: 0 }}>
          <div className="user-name">{user?.name}</div>
          <div className="user-mail">{ROLE_LABEL[user?.role]}</div>
        </div>
        <div style={{ marginLeft: "auto", display: "flex", gap: 2 }}>
          <ThemeToggle />
          <button className="icon-btn" title="Keluar" onClick={logout}>
            <Icon name="logout" size={19} />
          </button>
        </div>
      </div>
    </aside>
  );
}
