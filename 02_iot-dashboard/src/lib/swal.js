// =====================================================
// WRAPPER SweetAlert2
// Popup & toast bertema, otomatis mengikuti dark mode.
// =====================================================
import Swal from "sweetalert2";

function isDark() {
  return document.documentElement.getAttribute("data-theme") === "dark";
}

function theme() {
  return {
    background: isDark() ? "#1a232d" : "#ffffff",
    color: isDark() ? "#e7edf2" : "#16202a",
    confirmButtonColor: "#ef5b25",
    cancelButtonColor: isDark() ? "#3a4754" : "#93a1ad",
  };
}

// Notifikasi tengah layar
export function notify(icon, title, text) {
  return Swal.fire({ icon, title, text, ...theme() });
}

// Dialog konfirmasi (Promise<boolean>)
export function confirmDialog({
  title,
  text,
  icon = "warning",
  confirmText = "Ya",
  cancelText = "Batal",
}) {
  return Swal.fire({
    icon,
    title,
    text,
    showCancelButton: true,
    confirmButtonText: confirmText,
    cancelButtonText: cancelText,
    reverseButtons: true,
    ...theme(),
  }).then((r) => r.isConfirmed);
}

// Toast pojok kanan atas
export function toast(icon, title) {
  return Swal.fire({
    toast: true,
    position: "top-end",
    icon,
    title,
    showConfirmButton: false,
    timer: 2600,
    timerProgressBar: true,
    ...theme(),
  });
}
