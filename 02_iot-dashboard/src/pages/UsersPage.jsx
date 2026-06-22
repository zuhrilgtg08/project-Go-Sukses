import { useEffect, useState } from "react";
import {
  listUsers,
  adminCreateUser,
  updateUser,
  updateUserRole,
  deleteUser,
  ROLES,
  ROLE_LABEL,
} from "../lib/auth";
import { useAuth } from "../context/AuthContext";
import { PageHead } from "../components/Ui";
import Icon from "../components/Icon";
import { notify, confirmDialog, toast } from "../lib/swal";

function fmtDate(iso) {
  try {
    return new Date(iso).toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "-";
  }
}

const cleanErr = (m = "") => m.replace("Firebase: ", "").trim();

const EMPTY = { name: "", email: "", password: "", role: ROLES.VIEWER };

export default function UsersPage() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | { mode: 'create'|'edit', id? }
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(EMPTY);

  const refresh = async () => {
    setLoading(true);
    try {
      setUsers(await listUsers());
    } catch (err) {
      notify("error", "Gagal memuat", cleanErr(err.message));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  // true jika user ini admin terakhir → cegah turun role / hapus
  const isLastAdmin = (id) => {
    const target = users.find((u) => u.id === id);
    const admins = users.filter((u) => u.role === ROLES.ADMIN);
    return target?.role === ROLES.ADMIN && admins.length <= 1;
  };

  const openCreate = () => {
    setForm(EMPTY);
    setError("");
    setModal({ mode: "create" });
  };

  const openEdit = (u) => {
    setForm({ name: u.name, email: u.email, password: "", role: u.role });
    setError("");
    setModal({ mode: "edit", id: u.id });
  };

  const closeModal = () => setModal(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // Guard: jangan turunkan role admin terakhir
    if (
      modal.mode === "edit" &&
      form.role !== ROLES.ADMIN &&
      isLastAdmin(modal.id)
    ) {
      setError("Tidak bisa menurunkan role admin terakhir.");
      return;
    }

    setSaving(true);
    try {
      if (modal.mode === "create") {
        await adminCreateUser(form);
        toast("success", "Pengguna ditambahkan");
      } else {
        await updateUser(modal.id, {
          name: form.name,
          email: form.email,
          role: form.role,
        });
        toast("success", "Data pengguna diperbarui");
      }
      setForm(EMPTY);
      closeModal();
      await refresh();
    } catch (err) {
      setError(cleanErr(err.message));
    } finally {
      setSaving(false);
    }
  };

  const onRole = async (id, role) => {
    if (role !== ROLES.ADMIN && isLastAdmin(id)) {
      notify("warning", "Tidak diizinkan", "Tidak bisa menurunkan role admin terakhir.");
      return;
    }
    try {
      await updateUserRole(id, role);
      await refresh();
      toast("success", "Role diperbarui");
    } catch (err) {
      notify("error", "Gagal", cleanErr(err.message));
    }
  };

  const onDelete = async (id, name) => {
    const ok = await confirmDialog({
      title: "Hapus pengguna?",
      text: `Profil "${name}" akan dihapus dari aplikasi.`,
      icon: "warning",
      confirmText: "Ya, hapus",
    });
    if (!ok) return;
    try {
      await deleteUser(id);
      await refresh();
      toast("success", "Pengguna dihapus");
    } catch (err) {
      notify("error", "Gagal menghapus", cleanErr(err.message));
    }
  };

  const counts = {
    total: users.length,
    admin: users.filter((u) => u.role === ROLES.ADMIN).length,
    operator: users.filter((u) => u.role === ROLES.OPERATOR).length,
    viewer: users.filter((u) => u.role === ROLES.VIEWER).length,
  };

  const editing = modal?.mode === "edit";
  const editingUser = editing ? users.find((u) => u.id === modal.id) : null;

  // Opsi "Admin" dinonaktifkan jika sudah ada admin & target bukan admin itu sendiri
  const adminOptionDisabled = (currentRole) =>
    counts.admin > 0 && currentRole !== ROLES.ADMIN;

  const roleOptions = (currentRole) =>
    Object.values(ROLES).map((r) => (
      <option
        key={r}
        value={r}
        disabled={r === ROLES.ADMIN && adminOptionDisabled(currentRole)}
      >
        {ROLE_LABEL[r]}
      </option>
    ));

  return (
    <>
      <PageHead
        title="Manajemen Pengguna"
        subtitle="Kelola akun dan hak akses (role) pengguna dashboard"
      >
        <button className="btn btn-primary" onClick={openCreate}>
          <Icon name="plus" size={17} /> Tambah Pengguna
        </button>
      </PageHead>

      <div className="grid-kpi">
        <SummaryCard title="Total Pengguna" value={counts.total} color="#1f5f5b" />
        <SummaryCard title="Admin" value={counts.admin} color="#ef5b25" />
        <SummaryCard title="Operator" value={counts.operator} color="#6dcfd6" />
        <SummaryCard title="Viewer" value={counts.viewer} color="#b5d33d" />
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        <table className="table">
          <thead>
            <tr>
              <th>Nama</th>
              <th>Email</th>
              <th>Role</th>
              <th>Terdaftar</th>
              <th style={{ textAlign: "right" }}>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", color: "var(--muted)" }}>
                  Memuat data…
                </td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={5} style={{ textAlign: "center", color: "var(--muted)" }}>
                  Belum ada pengguna.
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 600 }}>
                    {u.name}
                    {u.id === me?.id && (
                      <span style={{ color: "var(--muted)", fontWeight: 500 }}>
                        {" "}
                        (Anda)
                      </span>
                    )}
                  </td>
                  <td style={{ color: "var(--ink-soft)" }}>{u.email}</td>
                  <td>
                    <select
                      className="input"
                      style={{ width: "auto", padding: "6px 10px" }}
                      value={u.role}
                      onChange={(e) => onRole(u.id, e.target.value)}
                    >
                      {roleOptions(u.role)}
                    </select>
                  </td>
                  <td style={{ color: "var(--ink-soft)" }}>{fmtDate(u.createdAt)}</td>
                  <td style={{ textAlign: "right" }}>
                    <div style={{ display: "inline-flex", gap: 8 }}>
                      <button
                        className="btn btn-sm"
                        onClick={() => openEdit(u)}
                        title="Edit data"
                      >
                        <Icon name="edit" size={15} />
                      </button>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => onDelete(u.id, u.name)}
                        disabled={u.id === me?.id}
                        title={
                          u.id === me?.id
                            ? "Tidak bisa hapus diri sendiri"
                            : "Hapus"
                        }
                      >
                        <Icon name="trash" size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modal && (
        <div className="modal-back" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>{editing ? "Edit Pengguna" : "Tambah Pengguna"}</h3>
            {error && <div className="alert error">{error}</div>}
            <form onSubmit={onSubmit}>
              <div className="field">
                <label>Nama lengkap</label>
                <input
                  className="input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
              <div className="field">
                <label>Email</label>
                <input
                  className="input"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
                {editing && (
                  <small style={{ color: "var(--muted)", fontSize: 12 }}>
                    Memperbarui email profil (tampilan). Email untuk login tetap
                    email akun Firebase Auth.
                  </small>
                )}
              </div>
              {!editing && (
                <div className="field">
                  <label>Password</label>
                  <input
                    className="input"
                    type="text"
                    placeholder="Minimal 6 karakter"
                    value={form.password}
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                    required
                  />
                </div>
              )}
              <div className="field">
                <label>Role</label>
                <select
                  className="input"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  {roleOptions(editing ? editingUser?.role : null)}
                </select>
                {counts.admin > 0 &&
                  (editing ? editingUser?.role !== ROLES.ADMIN : true) && (
                    <small style={{ color: "var(--muted)", fontSize: 12 }}>
                      Sudah ada admin — sistem dibatasi hanya 1 admin.
                    </small>
                  )}
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={closeModal}
                >
                  Batal
                </button>
                <button className="btn btn-primary" disabled={saving}>
                  {saving
                    ? "Menyimpan…"
                    : editing
                    ? "Simpan Perubahan"
                    : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function SummaryCard({ title, value, color }) {
  return (
    <div className="card kpi" style={{ minHeight: "auto" }}>
      <div className="kpi-title">{title}</div>
      <div className="kpi-body">
        <span className="kpi-value">{value}</span>
        <span
          className="kpi-badge"
          style={{ background: color, width: 46, height: 46, borderRadius: 12 }}
        >
          <Icon name="users" size={22} />
        </span>
      </div>
    </div>
  );
}
