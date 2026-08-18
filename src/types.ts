export type UserRole = 'admin' | 'petugas' | 'umum';
export type UserStatus = 'aktif' | 'nonaktif';

export interface User {
  id: string;
  nama: string;
  username: string;
  password?: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  lastLogin?: string;
}

export type MasterStatus = 'aktif' | 'nonaktif';

export interface JenisPenerimaan {
  id: string;
  kode: string;
  namaJenis: string;
  keterangan: string;
  status: MasterStatus;
  createdAt: string;
}

export interface SumberPenerimaan {
  id: string;
  kode: string;
  namaSumber: string;
  keterangan: string;
  kontak: string;
  status: MasterStatus;
  createdAt: string;
}

export type MetodePembayaran = 'Tunai' | 'Transfer' | 'QRIS' | 'Lainnya';

export interface Penerimaan {
  id: string;
  nomorTransaksi: string;
  nomorKwitansi: string;
  tanggal: string; // YYYY-MM-DD
  namaPembayar: string;
  idSumber: string;
  namaSumber: string;
  idJenis: string;
  namaJenis: string;
  uraian: string;
  metodePembayaran: MetodePembayaran;
  nominal: number;
  keterangan?: string;
  petugas: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Pengeluaran {
  id: string;
  tanggal: string;
  uraian: string;
  kategori: string;
  nominal: number;
  keterangan?: string;
  petugas: string;
  createdAt: string;
}

export interface Pengaturan {
  namaInstansi: string;
  logo: string;
  alamat: string;
  telepon: string;
  email: string;
  website: string;
  namaPimpinan: string;
  nipPimpinan: string;
  jabatan: string;
  namaBendahara: string;
  nipBendahara: string;
  kota: string;
  formatNomorTransaksi: string; // e.g. TRX-{YYYY}{MM}-{SEQ}
  formatNomorKwitansi: string; // e.g. KWT/{YYYY}/{SEQ}
  prefixTransaksi?: string;
  prefixKwitansi?: string;
  saldoAwalKas: number;
  targetBulanan: number;
}

export interface AuthSession {
  user: User;
  token: string;
  loginTime: string;
}

export type ActivePage =
  | 'dashboard'
  | 'input'
  | 'data'
  | 'jenis'
  | 'sumber'
  | 'laporan'
  | 'rekap'
  | 'kas'
  | 'pengaturan'
  | 'users'
  | 'input-penerimaan'
  | 'data-penerimaan'
  | 'jenis-penerimaan'
  | 'sumber-penerimaan'
  | 'laporan-penerimaan'
  | 'rekap-penerimaan'
  | 'laporan-kas'
  | 'manajemen-user'
  | 'gas-integration';

