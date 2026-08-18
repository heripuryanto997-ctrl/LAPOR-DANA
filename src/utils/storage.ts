import {
  User,
  JenisPenerimaan,
  SumberPenerimaan,
  Penerimaan,
  Pengeluaran,
  Pengaturan,
} from '../types';

const STORAGE_KEYS = {
  USERS: 'app_keuangan_users',
  JENIS: 'app_keuangan_jenis',
  SUMBER: 'app_keuangan_sumber',
  PENERIMAAN: 'app_keuangan_penerimaan',
  PENGELUARAN: 'app_keuangan_pengeluaran',
  PENGATURAN: 'app_keuangan_pengaturan',
  SESSION: 'app_keuangan_session',
};

const DEFAULT_PENGATURAN: Pengaturan = {
  namaInstansi: 'SISTEM PENERIMAAN KEUANGAN',
  logo: '',
  alamat: 'Jl. Merdeka No. 45, Kompleks Perkantoran Pemerintah, Jakarta Pusat',
  telepon: '(021) 555-0199 / 555-0123',
  email: 'keuangan@instansi.go.id',
  website: 'https://keuangan.instansi.go.id',
  namaPimpinan: 'Drs. H. Bambang Suryono, M.Si.',
  nipPimpinan: '19740512 199803 1 004',
  jabatan: 'Kepala Bagian Keuangan',
  namaBendahara: 'Siti Rahmawati, S.E., Ak.',
  nipBendahara: '19850920 200901 2 008',
  kota: 'Jakarta',
  formatNomorTransaksi: 'TRX-{YYYY}{MM}-{SEQ}',
  formatNomorKwitansi: 'KWT/{YYYY}/{SEQ}',
  saldoAwalKas: 25000000,
  targetBulanan: 150000000,
};

const DEFAULT_USERS: User[] = [
  {
    id: 'USR-001',
    nama: 'Administrator Utama',
    username: 'admin',
    password: 'admin123',
    role: 'admin',
    status: 'aktif',
    createdAt: '2026-01-01 08:00:00',
  },
  {
    id: 'USR-002',
    nama: 'Ahmad Fauzi (Petugas Loket)',
    username: 'petugas',
    password: 'petugas123',
    role: 'petugas',
    status: 'aktif',
    createdAt: '2026-01-05 09:00:00',
  },
  {
    id: 'USR-003',
    nama: 'Dewi Lestari (Bendahara Penerima)',
    username: 'dewi',
    password: 'dewi123',
    role: 'petugas',
    status: 'aktif',
    createdAt: '2026-02-01 10:15:00',
  },
  {
    id: 'USR-004',
    nama: 'Pengguna Umum (Viewer)',
    username: 'umum',
    password: 'umum123',
    role: 'umum',
    status: 'aktif',
    createdAt: '2026-02-15 08:00:00',
  },
];

const DEFAULT_JENIS: JenisPenerimaan[] = [
  {
    id: 'JENIS-001',
    kode: 'JP-01',
    namaJenis: 'Sumbangan',
    keterangan: 'Sumbangan sukarela, donasi masyarakat, dan bantuan pihak ketiga',
    status: 'aktif',
    createdAt: '2026-01-01 08:00:00',
  },
  {
    id: 'JENIS-002',
    kode: 'JP-02',
    namaJenis: 'Iuran',
    keterangan: 'Iuran rutin bulanan anggota, warga, dan wajib retribusi',
    status: 'aktif',
    createdAt: '2026-01-01 08:00:00',
  },
  {
    id: 'JENIS-003',
    kode: 'JP-03',
    namaJenis: 'Retribusi',
    keterangan: 'Retribusi layanan jasa umum, perizinan, dan pemanfaatan aset',
    status: 'aktif',
    createdAt: '2026-01-01 08:00:00',
  },
  {
    id: 'JENIS-004',
    kode: 'JP-04',
    namaJenis: 'Donasi',
    keterangan: 'Donasi program kemasyarakatan, tanggap darurat, dan sarana',
    status: 'aktif',
    createdAt: '2026-01-01 08:00:00',
  },
  {
    id: 'JENIS-005',
    kode: 'JP-05',
    namaJenis: 'Pembayaran Administrasi',
    keterangan: 'Biaya pendaftaran, legalisir dokumen, dan sertifikasi layanan',
    status: 'aktif',
    createdAt: '2026-01-01 08:00:00',
  },
  {
    id: 'JENIS-006',
    kode: 'JP-06',
    namaJenis: 'Pendapatan Lainnya',
    keterangan: 'Jasa giro bank, sewa fasilitas berkala, dan pendapatan sah lainnya',
    status: 'aktif',
    createdAt: '2026-01-01 08:00:00',
  },
];

const DEFAULT_SUMBER: SumberPenerimaan[] = [
  {
    id: 'SUMBER-001',
    kode: 'SB-01',
    namaSumber: 'Masyarakat Umum / Perorangan',
    keterangan: 'Warga perseorangan pembayar retribusi & iuran sukarela',
    kontak: '0812-3456-7890',
    status: 'aktif',
    createdAt: '2026-01-01 08:00:00',
  },
  {
    id: 'SUMBER-002',
    kode: 'SB-02',
    namaSumber: 'Perusahaan / CSR Swasta',
    keterangan: 'Kontribusi program kemitraan usaha swasta dan BUMD',
    kontak: '(021) 789-0123',
    status: 'aktif',
    createdAt: '2026-01-01 08:00:00',
  },
  {
    id: 'SUMBER-003',
    kode: 'SB-03',
    namaSumber: 'Instansi Pemerintah / Dinas Terkait',
    keterangan: 'Penerimaan antar lembaga dan hibah kedinasan',
    kontak: '(021) 345-6789',
    status: 'aktif',
    createdAt: '2026-01-01 08:00:00',
  },
  {
    id: 'SUMBER-004',
    kode: 'SB-04',
    namaSumber: 'Komite & Paguyuban Mitra',
    keterangan: 'Iuran kemitraan dan koordinasi bersama',
    kontak: '0857-1122-3344',
    status: 'aktif',
    createdAt: '2026-01-01 08:00:00',
  },
  {
    id: 'SUMBER-005',
    kode: 'SB-05',
    namaSumber: 'Alumni & Yayasan Sosial',
    keterangan: 'Donatur yayasan pembinaan dan pengembangan sarana',
    kontak: '0819-8765-4321',
    status: 'aktif',
    createdAt: '2026-01-01 08:00:00',
  },
];

const DEFAULT_PENERIMAAN: Penerimaan[] = [
  {
    id: 'PNR-001',
    nomorTransaksi: 'TRX-202608-0001',
    nomorKwitansi: 'KWT/2026/0001',
    tanggal: '2026-08-18',
    namaPembayar: 'PT Graha Mandiri Abadi',
    idSumber: 'SUMBER-002',
    namaSumber: 'Perusahaan / CSR Swasta',
    idJenis: 'JENIS-003',
    namaJenis: 'Retribusi',
    uraian: 'Pembayaran retribusi izin pemanfaatan gedung serbaguna triwulan III',
    metodePembayaran: 'Transfer',
    nominal: 18500000,
    keterangan: 'Bank Mandiri Ref: TRF98371892',
    petugas: 'Ahmad Fauzi',
    createdAt: '2026-08-18 08:30:00',
  },
  {
    id: 'PNR-002',
    nomorTransaksi: 'TRX-202608-0002',
    nomorKwitansi: 'KWT/2026/0002',
    tanggal: '2026-08-18',
    namaPembayar: 'Hendra Gunawan',
    idSumber: 'SUMBER-001',
    namaSumber: 'Masyarakat Umum / Perorangan',
    idJenis: 'JENIS-005',
    namaJenis: 'Pembayaran Administrasi',
    uraian: 'Biaya legalisir sertifikat dan verifikasi dokumen administrasi kependudukan',
    metodePembayaran: 'QRIS',
    nominal: 350000,
    keterangan: 'QRIS Settlement ID: QRS-883921',
    petugas: 'Ahmad Fauzi',
    createdAt: '2026-08-18 09:15:00',
  },
  {
    id: 'PNR-003',
    nomorTransaksi: 'TRX-202608-0003',
    nomorKwitansi: 'KWT/2026/0003',
    tanggal: '2026-08-17',
    namaPembayar: 'Yayasan Bakti Nusantara',
    idSumber: 'SUMBER-005',
    namaSumber: 'Alumni & Yayasan Sosial',
    idJenis: 'JENIS-004',
    namaJenis: 'Donasi',
    uraian: 'Donasi pengadaan sarana buku bacaan perpustakaan umum peringatan HUT RI',
    metodePembayaran: 'Transfer',
    nominal: 12500000,
    keterangan: 'BCA Transfer No: 7726190',
    petugas: 'Dewi Lestari',
    createdAt: '2026-08-17 11:00:00',
  },
  {
    id: 'PNR-004',
    nomorTransaksi: 'TRX-202608-0004',
    nomorKwitansi: 'KWT/2026/0004',
    tanggal: '2026-08-16',
    namaPembayar: 'Ibu Ratna Susanti',
    idSumber: 'SUMBER-001',
    namaSumber: 'Masyarakat Umum / Perorangan',
    idJenis: 'JENIS-002',
    namaJenis: 'Iuran',
    uraian: 'Iuran pemeliharaan kebersihan dan keamanan lingkungan periode Agustus',
    metodePembayaran: 'Tunai',
    nominal: 450000,
    keterangan: 'Diterima tunai di loket 1',
    petugas: 'Ahmad Fauzi',
    createdAt: '2026-08-16 10:20:00',
  },
  {
    id: 'PNR-005',
    nomorTransaksi: 'TRX-202608-0005',
    nomorKwitansi: 'KWT/2026/0005',
    tanggal: '2026-08-15',
    namaPembayar: 'CV Bintang Sentosa',
    idSumber: 'SUMBER-002',
    namaSumber: 'Perusahaan / CSR Swasta',
    idJenis: 'JENIS-001',
    namaJenis: 'Sumbangan',
    uraian: 'Sumbangan partisipasi sponsorship kegiatan sosial kemasyarakatan',
    metodePembayaran: 'Transfer',
    nominal: 8000000,
    keterangan: 'Bank BNI Ref: BNI448912',
    petugas: 'Dewi Lestari',
    createdAt: '2026-08-15 14:10:00',
  },
  {
    id: 'PNR-006',
    nomorTransaksi: 'TRX-202608-0006',
    nomorKwitansi: 'KWT/2026/0006',
    tanggal: '2026-08-12',
    namaPembayar: 'Dinas Pariwisata & Kebudayaan',
    idSumber: 'SUMBER-003',
    namaSumber: 'Instansi Pemerintah / Dinas Terkait',
    idJenis: 'JENIS-006',
    namaJenis: 'Pendapatan Lainnya',
    uraian: 'Bagi hasil sewa stan pameran produk UMKM daerah',
    metodePembayaran: 'Transfer',
    nominal: 15750000,
    keterangan: 'SP2D Kas Daerah No: 9912/PAD/2026',
    petugas: 'Dewi Lestari',
    createdAt: '2026-08-12 13:45:00',
  },
  {
    id: 'PNR-007',
    nomorTransaksi: 'TRX-202608-0007',
    nomorKwitansi: 'KWT/2026/0007',
    tanggal: '2026-08-10',
    namaPembayar: 'Komite Bersama Warga Sejahtera',
    idSumber: 'SUMBER-004',
    namaSumber: 'Komite & Paguyuban Mitra',
    idJenis: 'JENIS-002',
    namaJenis: 'Iuran',
    uraian: 'Penyetoran kolektif iuran anggota paguyuban mitra binaan',
    metodePembayaran: 'Tunai',
    nominal: 6200000,
    keterangan: 'Diserahkan oleh ketua komite Bpk. Sugeng',
    petugas: 'Ahmad Fauzi',
    createdAt: '2026-08-10 11:30:00',
  },
  {
    id: 'PNR-008',
    nomorTransaksi: 'TRX-202607-0025',
    nomorKwitansi: 'KWT/2026/0078',
    tanggal: '2026-07-28',
    namaPembayar: 'PT Sinar Pembangunan Jaya',
    idSumber: 'SUMBER-002',
    namaSumber: 'Perusahaan / CSR Swasta',
    idJenis: 'JENIS-003',
    namaJenis: 'Retribusi',
    uraian: 'Retribusi izin reklame dan papan informasi outdoor semester II',
    metodePembayaran: 'Transfer',
    nominal: 24000000,
    keterangan: 'Bank Mandiri Ref: RET-990182',
    petugas: 'Dewi Lestari',
    createdAt: '2026-07-28 09:40:00',
  },
  {
    id: 'PNR-009',
    nomorTransaksi: 'TRX-202607-0026',
    nomorKwitansi: 'KWT/2026/0079',
    tanggal: '2026-07-15',
    namaPembayar: 'Paguyuban Alumni Peduli',
    idSumber: 'SUMBER-005',
    namaSumber: 'Alumni & Yayasan Sosial',
    idJenis: 'JENIS-004',
    namaJenis: 'Donasi',
    uraian: 'Bantuan donasi sarana teknologi informasi lab komputer',
    metodePembayaran: 'Transfer',
    nominal: 20000000,
    keterangan: 'BCA No Ref: ALUM-77612',
    petugas: 'Ahmad Fauzi',
    createdAt: '2026-07-15 15:00:00',
  },
  {
    id: 'PNR-010',
    nomorTransaksi: 'TRX-202606-0018',
    nomorKwitansi: 'KWT/2026/0052',
    tanggal: '2026-06-20',
    namaPembayar: 'Koperasi Karyawan Makmur',
    idSumber: 'SUMBER-004',
    namaSumber: 'Komite & Paguyuban Mitra',
    idJenis: 'JENIS-001',
    namaJenis: 'Sumbangan',
    uraian: 'Sumbangan perbaikan fasilitas air bersih dan sanitasi',
    metodePembayaran: 'Transfer',
    nominal: 11000000,
    keterangan: 'Transfer Kas Koperasi',
    petugas: 'Dewi Lestari',
    createdAt: '2026-06-20 10:10:00',
  },
];

const DEFAULT_PENGELUARAN: Pengeluaran[] = [
  {
    id: 'KAS-OUT-001',
    tanggal: '2026-08-05',
    uraian: 'Biaya operasional cetak blangko kwitansi & kertas struk loket',
    kategori: 'Operasional Kantor',
    nominal: 1250000,
    keterangan: 'Percetakan Mitra Grafika',
    petugas: 'Ahmad Fauzi',
    createdAt: '2026-08-05 10:00:00',
  },
  {
    id: 'KAS-OUT-002',
    tanggal: '2026-08-10',
    uraian: 'Perawatan berkala mesin EDC dan koneksi printer kasir',
    kategori: 'Pemeliharaan',
    nominal: 750000,
    keterangan: 'Teknisi IT Mandiri',
    petugas: 'Dewi Lestari',
    createdAt: '2026-08-10 14:00:00',
  },
];

export const storage = {
  // Pengaturan
  getPengaturan(): Pengaturan {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PENGATURAN);
      if (!data) return DEFAULT_PENGATURAN;
      const parsed = JSON.parse(data) as Pengaturan;
      // Auto-migrate old default texts
      if (
        parsed.namaInstansi === 'BADAN PENGELOLA KEUANGAN & ASET DAERAH' ||
        parsed.namaInstansi === 'BADAN PENGELOLA KEUANGAN & ASET' ||
        parsed.namaInstansi === 'BADAN PENGELOLA KEUANGAN'
      ) {
        parsed.namaInstansi = DEFAULT_PENGATURAN.namaInstansi;
      }
      if (parsed.jabatan === 'Kepala Badan Pengelola Keuangan') {
        parsed.jabatan = DEFAULT_PENGATURAN.jabatan;
      }
      return parsed;
    } catch {
      return DEFAULT_PENGATURAN;
    }
  },
  savePengaturan(pengaturan: Pengaturan): void {
    localStorage.setItem(STORAGE_KEYS.PENGATURAN, JSON.stringify(pengaturan));
  },

  // Users
  getUsers(): User[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.USERS);
      let users: User[] = data ? JSON.parse(data) : DEFAULT_USERS;
      // Ensure 'umum' role user is available
      if (!users.some((u) => u.username === 'umum' || u.role === 'umum')) {
        const defaultUmum = DEFAULT_USERS.find((u) => u.username === 'umum');
        if (defaultUmum) {
          users = [...users, defaultUmum];
        }
      }
      return users;
    } catch {
      return DEFAULT_USERS;
    }
  },
  saveUsers(users: User[]): void {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  },

  // Jenis Penerimaan
  getJenis(): JenisPenerimaan[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.JENIS);
      return data ? JSON.parse(data) : DEFAULT_JENIS;
    } catch {
      return DEFAULT_JENIS;
    }
  },
  saveJenis(jenis: JenisPenerimaan[]): void {
    localStorage.setItem(STORAGE_KEYS.JENIS, JSON.stringify(jenis));
  },

  // Sumber Penerimaan
  getSumber(): SumberPenerimaan[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SUMBER);
      return data ? JSON.parse(data) : DEFAULT_SUMBER;
    } catch {
      return DEFAULT_SUMBER;
    }
  },
  saveSumber(sumber: SumberPenerimaan[]): void {
    localStorage.setItem(STORAGE_KEYS.SUMBER, JSON.stringify(sumber));
  },

  // Penerimaan
  getPenerimaan(): Penerimaan[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PENERIMAAN);
      return data ? JSON.parse(data) : DEFAULT_PENERIMAAN;
    } catch {
      return DEFAULT_PENERIMAAN;
    }
  },
  savePenerimaan(penerimaan: Penerimaan[]): void {
    localStorage.setItem(STORAGE_KEYS.PENERIMAAN, JSON.stringify(penerimaan));
  },

  // Pengeluaran
  getPengeluaran(): Pengeluaran[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PENGELUARAN);
      return data ? JSON.parse(data) : DEFAULT_PENGELUARAN;
    } catch {
      return DEFAULT_PENGELUARAN;
    }
  },
  savePengeluaran(pengeluaran: Pengeluaran[]): void {
    localStorage.setItem(STORAGE_KEYS.PENGELUARAN, JSON.stringify(pengeluaran));
  },

  // Session
  getSession(): { user: User; token: string } | null {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SESSION);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },
  setSession(session: { user: User; token: string } | null): void {
    if (session) {
      localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
    } else {
      localStorage.removeItem(STORAGE_KEYS.SESSION);
    }
  },

  // Database Backup & Restore
  exportFullDatabase(): string {
    const backup = {
      version: '1.0',
      timestamp: new Date().toISOString(),
      pengaturan: this.getPengaturan(),
      users: this.getUsers(),
      jenis: this.getJenis(),
      sumber: this.getSumber(),
      penerimaan: this.getPenerimaan(),
      pengeluaran: this.getPengeluaran(),
    };
    return JSON.stringify(backup, null, 2);
  },

  importDatabase(jsonStr: string): boolean {
    try {
      const data = JSON.parse(jsonStr);
      if (data.pengaturan) this.savePengaturan(data.pengaturan);
      if (data.users) this.saveUsers(data.users);
      if (data.jenis) this.saveJenis(data.jenis);
      if (data.sumber) this.saveSumber(data.sumber);
      if (data.penerimaan) this.savePenerimaan(data.penerimaan);
      if (data.pengeluaran) this.savePengeluaran(data.pengeluaran);
      return true;
    } catch (e) {
      console.error('Failed to import database:', e);
      return false;
    }
  },

  resetToDefault(): void {
    localStorage.setItem(STORAGE_KEYS.PENGATURAN, JSON.stringify(DEFAULT_PENGATURAN));
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(DEFAULT_USERS));
    localStorage.setItem(STORAGE_KEYS.JENIS, JSON.stringify(DEFAULT_JENIS));
    localStorage.setItem(STORAGE_KEYS.SUMBER, JSON.stringify(DEFAULT_SUMBER));
    localStorage.setItem(STORAGE_KEYS.PENERIMAAN, JSON.stringify(DEFAULT_PENERIMAAN));
    localStorage.setItem(STORAGE_KEYS.PENGELUARAN, JSON.stringify(DEFAULT_PENGELUARAN));
  },
};

// Direct export helpers for clean consumption in React components
export const getStoredUsers = () => storage.getUsers();
export const saveStoredUsers = (users: User[]) => storage.saveUsers(users);

export const getStoredJenis = () => storage.getJenis();
export const saveStoredJenis = (jenis: JenisPenerimaan[]) => storage.saveJenis(jenis);

export const getStoredSumber = () => storage.getSumber();
export const saveStoredSumber = (sumber: SumberPenerimaan[]) => storage.saveSumber(sumber);

export const getStoredPenerimaan = () => storage.getPenerimaan();
export const saveStoredPenerimaan = (penerimaan: Penerimaan[]) => storage.savePenerimaan(penerimaan);

export const getStoredPengeluaran = () => storage.getPengeluaran();
export const saveStoredPengeluaran = (pengeluaran: Pengeluaran[]) => storage.savePengeluaran(pengeluaran);

export const getStoredPengaturan = () => storage.getPengaturan();
export const saveStoredPengaturan = (pengaturan: Pengaturan) => storage.savePengaturan(pengaturan);

export const getStoredCurrentUser = (): User | null => {
  const session = storage.getSession();
  return session ? session.user : null;
};
export const saveStoredCurrentUser = (user: User | null) => {
  if (user) {
    storage.setSession({ user, token: 'token-' + Date.now() });
  } else {
    storage.setSession(null);
  }
};


