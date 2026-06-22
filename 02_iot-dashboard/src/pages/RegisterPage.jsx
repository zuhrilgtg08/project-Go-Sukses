import { useState } from "react";
import { Link, useNavigate, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AuthSide from "../components/AuthSide";
import ThemeToggle from "../components/ThemeToggle";

const cleanErr = (m = "") =>
  m.replace("Firebase: ", "").replace(/\(auth.*\)\.?/, "").trim() ||
  "Terjadi kesalahan.";

export default function RegisterPage() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const onChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 6) {
      setError("Password minimal 6 karakter.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Konfirmasi password tidak cocok.");
      return;
    }
    setBusy(true);
    try {
      // register() sekaligus sign-in via Firebase.
      // User baru = viewer (atau admin jika belum ada admin).
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
      });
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
          <h2>Buat akun baru</h2>
          <p className="muted">
            Daftar untuk mulai memantau perangkat IoT Anda.
          </p>

          {error && <div className="alert error">{error}</div>}

          <div className="field">
            <label>Nama lengkap</label>
            <input
              className="input"
              name="name"
              placeholder="Nama Anda"
              value={form.name}
              onChange={onChange}
              required
            />
          </div>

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
              placeholder="Minimal 6 karakter"
              value={form.password}
              onChange={onChange}
              required
            />
          </div>

          <div className="field">
            <label>Konfirmasi password</label>
            <input
              className="input"
              name="confirm"
              type="password"
              placeholder="Ulangi password"
              value={form.confirm}
              onChange={onChange}
              required
            />
          </div>

          <button className="btn btn-primary full-btn" disabled={busy}>
            {busy ? "Memproses…" : "Daftar"}
          </button>

          <div className="auth-foot">
            Sudah punya akun? <Link to="/login">Masuk</Link>
          </div>

          <div className="demo-box">
            Akun baru berperan <b>Viewer</b>. Admin dapat mengubah role di menu
            <b> Pengguna</b>.
          </div>
        </form>
      </div>
    </div>
  );
}
