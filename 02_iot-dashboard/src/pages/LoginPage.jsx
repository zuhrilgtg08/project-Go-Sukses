import { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthSide from "../components/AuthSide";
import ThemeToggle from "../components/ThemeToggle";

const cleanErr = (m = "") =>
  m.replace("Firebase: ", "").replace(/\(auth.*\)\.?/, "").trim() ||
  "Terjadi kesalahan.";

export default function LoginPage() {
  const { login, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(form);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(cleanErr(err.message));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">
      <AuthSide />
      <div className="auth-topbar">
        <ThemeToggle className="icon-btn" />
      </div>
      <div className="auth-form-wrap">
        <form className="auth-form" onSubmit={onSubmit}>
          <h2>Selamat datang 👋</h2>
          <p className="muted">Masuk untuk mengakses dashboard Anda.</p>

          {error && <div className="alert error">{error}</div>}

          <div className="field">
            <label>Email</label>
            <input
              className="input"
              name="email"
              type="email"
              placeholder="nama@email.com"
              value={form.email}
              onChange={onChange}
              required
            />
          </div>

          <div className="field">
            <label>Password</label>
            <input
              className="input"
              name="password"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={onChange}
              required
            />
          </div>

          <button className="btn btn-primary full-btn" disabled={busy}>
            {busy ? "Memproses…" : "Masuk"}
          </button>

          <div className="auth-foot">
            Belum punya akun? <Link to="/register">Daftar di sini</Link>
          </div>

          <div className="demo-box">
            Login menggunakan akun Firebase. Belum punya admin? Akun{" "}
            <b>pertama</b> yang mendaftar otomatis menjadi <b>Admin</b>.
          </div>
        </form>
      </div>
    </div>
  );
}
