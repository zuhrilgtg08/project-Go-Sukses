import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Hanya untuk user yang sudah login
export function ProtectedRoute({ children }) {
  const { user, ready } = useAuth();
  const location = useLocation();

  if (!ready) return <div className="center-screen">Memuat…</div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

// Batasi akses fitur tertentu berdasarkan role
export function RoleRoute({ feature, children }) {
  const { can } = useAuth();
  if (!can(feature)) return <Navigate to="/dashboard" replace />;
  return children;
}
