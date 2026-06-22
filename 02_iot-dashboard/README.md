# AirDash — Dashboard IoT Monitoring Udara

Dashboard kontrol & monitoring **suhu, kelembaban, CO, dan CO₂** untuk perangkat
ESP32 via MQTT. Tampilan terinspirasi gaya "AgriDash" (tema terang, kartu KPI,
grafik area + bar), lengkap dengan **login, registrasi, manajemen pengguna, dan
role akses**.

## Menjalankan

```bash
npm install
npm run dev      # buka http://localhost:5174
npm run build    # build produksi ke /dist
```

### Akun & role (Firebase)

Autentikasi memakai **Firebase Authentication** (project
`iot-air-monitoring-35ef3`, sama dengan dashboard lama). Profil & role disimpan
di Firestore koleksi `users`.

- **Daftar akun pertama** lewat halaman Registrasi → otomatis menjadi **Admin**
  (selama belum ada admin lain).
- Registrasi berikutnya menghasilkan **Viewer**; admin dapat menaikkan role di
  menu **Pengguna**.

> **Aktifkan dulu** sign-in *Email/Password* di Firebase Console → Authentication,
> dan pastikan Firestore rules mengizinkan user terautentikasi membaca/menulis
> koleksi `users`.

## Role & Hak Akses

| Fitur        | Admin | Operator | Viewer |
| ------------ | :---: | :------: | :----: |
| Dashboard    |  ✅   |   ✅     |  ✅    |
| Monitoring   |  ✅   |   ✅     |  ✅    |
| Riwayat      |  ✅   |   ✅     |  ✅    |
| Kontrol      |  ✅   |   ✅     |  ❌    |
| Pengguna     |  ✅   |   ❌     |  ❌    |

## MQTT

Broker WebSocket default: `ws://10.24.149.27:9001` (ubah lewat
`localStorage.broker_url` atau di `src/lib/config.js`).

**Topik** (identik dengan sketch `Kode_Sending_MQTT_ESP32V1`):

- Monitoring (subscribe): `iot/monitoring/temp`, `/humidity`, `/co2`, `/co`
- Status: `iot/status` → `AMAN` / `WASPADA` / `BAHAYA`
- Mode: `iot/mode/status` → `AUTO` / `MANUAL`
- Kontrol (publish):
  - `iot/control/mode` → `AUTO` | `MANUAL`
  - `iot/control/fan` → `ON` | `OFF`
  - `iot/control/buzzer` → `ON` | `OFF`
  - `iot/control/led` → `GREEN` | `YELLOW` | `RED` | `OFF`

> Kontrol aktuator hanya aktif saat perangkat dalam mode **MANUAL**.

## Riwayat Sensor (Firestore)

Halaman **Riwayat** membaca koleksi `history` di Firestore (data time-series
suhu/kelembaban/CO/CO₂ + status). Tersedia pilihan jumlah data, grafik tren
historis per sensor, ringkasan min/rata²/max, tabel, dan ekspor CSV.

Data history diisi oleh backend **`iot-dashboard/backend/mqtt-firestore.js`**
yang kini menyimpan snapshot ke koleksi `history` setiap **60 detik**:

```bash
cd ../iot-dashboard/backend
npm install
node mqtt-firestore.js
```

> Tanpa backend berjalan, koleksi `history` kosong dan halaman menampilkan
> pesan "Belum ada data riwayat". Pastikan Firestore rules mengizinkan baca
> koleksi `history` untuk user terautentikasi.

## Fitur lain

- **Dark mode** — toggle di sidebar (atau pojok kanan atas halaman login).
  Preferensi tersimpan di `localStorage` dan mengikuti preferensi OS saat
  pertama dibuka.
- **Popup SweetAlert2** — konfirmasi hapus & notifikasi (toast) memakai
  SweetAlert2 yang ikut bertema gelap/terang, menggantikan `alert()` bawaan.

## Struktur

```
src/
  context/   AuthContext (Firebase auth+role), MqttContext, ThemeContext
  hooks/     useMQTT (subscribe + riwayat + publish)
  lib/       firebase.js (config), auth.js (Firebase Auth + Firestore),
             config.js (broker/topik), thresholds.js, swal.js (SweetAlert2)
  components/Sidebar, Layout, Guards, Ui, Icon, ThemeToggle, AuthSide
  pages/     Login, Register, Dashboard, Monitoring, Control, Users
```

## Catatan

- Menghapus pengguna dari menu **Pengguna** menghapus profil Firestore-nya
  (mencabut akses & role). Menghapus **akun Firebase Auth** sepenuhnya butuh
  Admin SDK di sisi server.
- Membuat user dari panel admin memakai instance Firebase App sekunder agar
  sesi admin tidak ikut berganti.
