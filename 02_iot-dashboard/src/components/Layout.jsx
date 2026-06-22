import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import { MqttProvider } from "../context/MqttContext";
import { WeatherProvider } from "../context/WeatherContext";

// Shell aplikasi: sidebar + area konten. MQTT & cuaca di-provide
// sekali di sini agar semua halaman berbagi satu sumber data.
export default function Layout() {
  return (
    <MqttProvider>
      <WeatherProvider>
        <div className="app">
          <Sidebar />
          <main className="main">
            <Outlet />
          </main>
        </div>
      </WeatherProvider>
    </MqttProvider>
  );
}
