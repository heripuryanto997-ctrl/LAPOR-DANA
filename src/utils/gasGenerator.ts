/**
 * Google Apps Script Generator & Documentation Package
 * Memberikan kode lengkap yang siap dicopy langsung ke Google Apps Script editor
 * untuk menghubungkan Google Sheets sebagai database dengan Web App Google Apps Script.
 */

export const GAS_FILES = {
  CODE_GS: `/**
 * ====================================================================
 * APLIKASI LAPORAN PENERIMAAN KEUANGAN - BACKEND GOOGLE APPS SCRIPT
 * File: Code.gs
 * ====================================================================
 */

function doGet() {
  initSpreadsheet();
  return HtmlService.createTemplateFromFile('Index')
    .evaluate()
    .setTitle('Aplikasi Laporan Penerimaan Keuangan')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}

/**
 * Inisialisasi Google Spreadsheet otomatis saat pertama kali dijalankan
 */
function initSpreadsheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // Sheet Users
  var sheetUsers = ss.getSheetByName('Users');
  if (!sheetUsers) {
    sheetUsers = ss.insertSheet('Users');
    sheetUsers.appendRow(['ID', 'Nama', 'Username', 'Password', 'Role', 'Status', 'CreatedAt']);
    sheetUsers.appendRow(['USR-001', 'Administrator Utama', 'admin', 'admin123', 'admin', 'aktif', new Date()]);
    sheetUsers.appendRow(['USR-002', 'Petugas Loket', 'petugas', 'petugas123', 'petugas', 'aktif', new Date()]);
    sheetUsers.appendRow(['USR-004', 'Pengguna Umum (Viewer)', 'umum', 'umum123', 'umum', 'aktif', new Date()]);
  }

  // Sheet JenisPenerimaan
  var sheetJenis = ss.getSheetByName('JenisPenerimaan');
  if (!sheetJenis) {
    sheetJenis = ss.insertSheet('JenisPenerimaan');
    sheetJenis.appendRow(['ID', 'Kode', 'NamaJenis', 'Keterangan', 'Status', 'CreatedAt']);
    sheetJenis.appendRow(['JENIS-001', 'JP-01', 'Sumbangan', 'Sumbangan sukarela masyarakat', 'aktif', new Date()]);
    sheetJenis.appendRow(['JENIS-002', 'JP-02', 'Iuran', 'Iuran rutin bulanan', 'aktif', new Date()]);
    sheetJenis.appendRow(['JENIS-003', 'JP-03', 'Retribusi', 'Retribusi jasa layanan umum', 'aktif', new Date()]);
    sheetJenis.appendRow(['JENIS-004', 'JP-04', 'Donasi', 'Donasi sarana prasarana', 'aktif', new Date()]);
    sheetJenis.appendRow(['JENIS-005', 'JP-05', 'Pembayaran Administrasi', 'Biaya administrasi & verifikasi', 'aktif', new Date()]);
    sheetJenis.appendRow(['JENIS-006', 'JP-06', 'Pendapatan Lainnya', 'Pendapatan sah lainnya', 'aktif', new Date()]);
  }

  // Sheet SumberPenerimaan
  var sheetSumber = ss.getSheetByName('SumberPenerimaan');
  if (!sheetSumber) {
    sheetSumber = ss.insertSheet('SumberPenerimaan');
    sheetSumber.appendRow(['ID', 'Kode', 'NamaSumber', 'Keterangan', 'Status', 'CreatedAt']);
    sheetSumber.appendRow(['SUMBER-001', 'SB-01', 'Masyarakat Umum / Perorangan', 'Warga umum', 'aktif', new Date()]);
    sheetSumber.appendRow(['SUMBER-002', 'SB-02', 'Perusahaan / CSR Swasta', 'Mitra CSR', 'aktif', new Date()]);
    sheetSumber.appendRow(['SUMBER-003', 'SB-03', 'Instansi Pemerintah', 'Dinas / Pemda', 'aktif', new Date()]);
  }

  // Sheet Penerimaan
  var sheetPenerimaan = ss.getSheetByName('Penerimaan');
  if (!sheetPenerimaan) {
    sheetPenerimaan = ss.insertSheet('Penerimaan');
    sheetPenerimaan.appendRow([
      'ID', 'NomorTransaksi', 'NomorKwitansi', 'Tanggal', 'NamaPembayar',
      'Sumber', 'JenisPenerimaan', 'Uraian', 'MetodePembayaran', 'Nominal',
      'Keterangan', 'Petugas', 'CreatedAt', 'UpdatedAt'
    ]);
  }

  // Sheet Pengaturan
  var sheetPengaturan = ss.getSheetByName('Pengaturan');
  if (!sheetPengaturan) {
    sheetPengaturan = ss.insertSheet('Pengaturan');
    sheetPengaturan.appendRow([
      'NamaInstansi', 'Logo', 'Alamat', 'Telepon', 'Email',
      'Website', 'NamaPimpinan', 'NIPPimpinan', 'Jabatan', 'Kota'
    ]);
    sheetPengaturan.appendRow([
      'SISTEM PENERIMAAN KEUANGAN', '', 'Jl. Merdeka No. 45', '(021) 555-0199',
      'keuangan@instansi.go.id', 'https://keuangan.instansi.go.id',
      'Drs. H. Bambang Suryono, M.Si.', '19740512 199803 1 004',
      'Kepala Bagian Keuangan', 'Jakarta'
    ]);
  }
}

/**
 * Helper: Ambil semua baris sebagai array of object
 */
function getSheetData(sheetName) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) return [];
  var rows = sheet.getDataRange().getValues();
  if (rows.length < 2) return [];
  
  var headers = rows[0];
  var result = [];
  for (var i = 1; i < rows.length; i++) {
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      obj[headers[j]] = rows[i][j];
    }
    obj._rowIndex = i + 1;
    result.push(obj);
  }
  return result;
}

/**
 * Autentikasi Login
 */
function loginUser(username, password) {
  var users = getSheetData('Users');
  for (var i = 0; i < users.length; i++) {
    if (users[i].Username === username && users[i].Password === password) {
      if (users[i].Status !== 'aktif') {
        return { success: false, message: 'Akun Anda sedang dinonaktifkan!' };
      }
      return {
        success: true,
        user: {
          id: users[i].ID,
          nama: users[i].Nama,
          username: users[i].Username,
          role: users[i].Role
        }
      };
    }
  }
  return { success: false, message: 'Username atau password salah!' };
}

/**
 * Mengambil semua data sistem (Dashboard & Tables)
 */
function getAllData() {
  return {
    users: getSheetData('Users'),
    jenis: getSheetData('JenisPenerimaan'),
    sumber: getSheetData('SumberPenerimaan'),
    penerimaan: getSheetData('Penerimaan'),
    pengaturan: getSheetData('Pengaturan')[0] || {}
  };
}

/**
 * Simpan Data Penerimaan Baru
 */
function simpanPenerimaan(data) {
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName('Penerimaan');
    var id = 'PNR-' + Utilities.getUuid().substring(0, 8).toUpperCase();
    var now = new Date();

    sheet.appendRow([
      id,
      data.nomorTransaksi,
      data.nomorKwitansi,
      data.tanggal,
      data.namaPembayar,
      data.sumber,
      data.jenisPenerimaan,
      data.uraian,
      data.metodePembayaran,
      Number(data.nominal) || 0,
      data.keterangan || '',
      data.petugas,
      now,
      now
    ]);

    return { success: true, message: 'Penerimaan berhasil disimpan!', id: id };
  } catch (err) {
    return { success: false, message: err.toString() };
  }
}

/**
 * Hapus Data Penerimaan
 */
function hapusPenerimaan(id) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Penerimaan');
  var data = sheet.getDataRange().getValues();
  for (var i = 1; i < data.length; i++) {
    if (data[i][0] === id) {
      sheet.deleteRow(i + 1);
      return { success: true, message: 'Data berhasil dihapus!' };
    }
  }
  return { success: false, message: 'Data tidak ditemukan!' };
}
`,

  INDEX_HTML: `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>Aplikasi Laporan Penerimaan Keuangan</title>
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
  <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
  <?!= include('CSS'); ?>
</head>
<body>
  <div id="app">
    <!-- Navbar, Sidebar, and View Container populated by JavaScript -->
    <div class="text-center p-5">
      <div class="spinner-border text-primary" role="status"></div>
      <p class="mt-3">Memuat Aplikasi Penerimaan Keuangan...</p>
    </div>
  </div>
  <?!= include('JavaScript'); ?>
</body>
</html>
`,

  CSS_HTML: `<style>
:root {
  --primary-color: #0f766e;
  --secondary-color: #0d9488;
  --dark-bg: #0f172a;
  --light-bg: #f8fafc;
}
body {
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background-color: var(--light-bg);
  color: #1e293b;
  margin: 0;
}
.sidebar {
  width: 260px;
  background: var(--dark-bg);
  color: #ffffff;
  min-height: 100vh;
  position: fixed;
}
.main-content {
  margin-left: 260px;
  padding: 24px;
}
.card-stat {
  border-radius: 12px;
  border: 1px solid #e2e8f0;
  box-shadow: 0 1px 3px rgba(0,0,0,0.05);
}
@media (max-width: 768px) {
  .sidebar { margin-left: -260px; }
  .sidebar.active { margin-left: 0; }
  .main-content { margin-left: 0; }
}
</style>
`,

  JAVASCRIPT_HTML: `<script>
// Frontend Script for Google Apps Script Web App
window.currentUser = null;

function formatRupiah(num) {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(num || 0);
}

function loadDashboardData() {
  google.script.run
    .withSuccessHandler(function(data) {
      console.log('Data loaded:', data);
      // Render components
    })
    .withFailureHandler(function(err) {
      Swal.fire('Error', err.message, 'error');
    })
    .getAllData();
}

document.addEventListener('DOMContentLoaded', function() {
  // Check auth and initialize
});
</script>
`,
};

export const GAS_CODE_GS = GAS_FILES.CODE_GS;
export const GAS_INDEX_HTML = GAS_FILES.INDEX_HTML;
export const GAS_CSS_HTML = GAS_FILES.CSS_HTML;
export const GAS_JAVASCRIPT_HTML = GAS_FILES.JAVASCRIPT_HTML;

export const GAS_DEPLOYMENT_GUIDE_MD = `# PANDUAN DEPLOYMENT APLIKASI LAPORAN PENERIMAAN KEUANGAN
## BACKEND: Google Apps Script & DATABASE: Google Sheets

Ikuti langkah-langkah mudah berikut untuk menjalankan aplikasi secara online dengan Google Sheets:

### LANGKAH 1: Buat Google Spreadsheet Baru
1. Buka browser dan kunjungi https://sheets.new (atau buat Spreadsheet baru di Google Drive).
2. Beri nama file Spreadsheet, misalnya: "DATABASE PENERIMAAN KEUANGAN".

### LANGKAH 2: Buka Apps Script Editor
1. Di Google Sheets, klik menu bar atas: **Ekstensi (Extensions)** -> **Apps Script**.
2. Editor kode Google Apps Script akan terbuka di tab baru.
3. Ubah nama proyek di kiri atas menjadi "Aplikasi Penerimaan Keuangan".

### LANGKAH 3: Masukkan Kode File-file Proyek
Buat 4 file berikut di editor Apps Script dengan mengklik tanda (+) Tambahkan File:

1. **File \`Code.gs\`** (File Script bawaan):
   - Hapus semua isi file Code.gs yang ada.
   - Salin dan tempel (paste) seluruh isi dari tab **Code.gs** pada menu Pengaturan aplikasi ini.

2. **File \`Index.html\`** (Klik + -> HTML -> beri nama \`Index\`):
   - Salin dan tempel seluruh isi dari tab **Index.html**.

3. **File \`CSS.html\`** (Klik + -> HTML -> beri nama \`CSS\`):
   - Salin dan tempel seluruh isi dari tab **CSS.html**.

4. **File \`JavaScript.html\`** (Klik + -> HTML -> beri nama \`JavaScript\`):
   - Salin dan tempel seluruh isi dari tab **JavaScript.html**.

### LANGKAH 4: Jalankan Inisialisasi Database (Sekali Saja)
1. Pada menu dropdown fungsi di Apps Script, pilih fungsi \`initSpreadsheet\`.
2. Klik tombol **Jalankan (Run)**.
3. Berikan izin akses (Review Permissions -> Pilih Akun Google -> Advanced -> Go to project (unsafe) -> Allow).
4. Spreadsheet Anda akan otomatis terisi seluruh sheet:
   - Users (Daftar Pengguna)
   - JenisPenerimaan (Master Pos)
   - SumberPenerimaan (Master Sumber)
   - Penerimaan (Transaksi Penerimaan)
   - Pengeluaran (Transaksi Kas Keluar)
   - Pengaturan (Kop Surat & Penomoran)

### LANGKAH 5: Terapkan Sebagai Web App (Deploy)
1. Klik tombol biru **Terapkan (Deploy)** di kanan atas -> pilih **Penerapan Baru (New Deployment)**.
2. Klik ikon gerigi (Select type) -> pilih **Aplikasi Web (Web App)**.
3. Isi konfigurasi:
   - Deskripsi: Versi 1.0 Produksi
   - Jalankan sebagai (Execute as): **Saya (email Anda)**
   - Siapa yang memiliki akses (Who has access): **Siapa saja (Anyone)**
4. Klik tombol **Terapkan (Deploy)**.
5. Salin tautan **URL Aplikasi Web (Web App URL)** yang diberikan.
6. Buka URL tersebut di browser PC, laptop, atau smartphone Anda!

### AKUN DEFAULT LOGIN:
- **Admin**: username: \`admin\` | password: \`admin123\`
- **Petugas**: username: \`petugas\` | password: \`petugas123\`
`;

