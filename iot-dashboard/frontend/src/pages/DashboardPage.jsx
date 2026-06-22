import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useRealtimeData } from "../hooks/useRealtimeData";
import { useMQTT } from "../hooks/useMQTT";
import Dashboard from "../components/Dashboard";
import LoadingScreen from "../components/LoadingScreen";

export default function DashboardPage() {
  const { user, userData, loading: authLoading } = useAuth();
  const { data, tempHistory, humHistory, logs, loading: dataLoading } = useRealtimeData();
  const { publish } = useMQTT();

  if (authLoading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;

  if (dataLoading) return <LoadingScreen />;

  return (
    <Dashboard
      data={data}
      tempHistory={tempHistory}
      humHistory={humHistory}
      logs={logs}
      publish={publish}
      role={userData?.role || "user"}
      userName={userData?.name || user.email}
    />
  );
}
