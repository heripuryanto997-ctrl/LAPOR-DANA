import React, { useState, useMemo } from 'react';
import {
  Wallet,
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  Settings,
  Calendar,
  Download,
  Printer,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Building2,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Penerimaan, Pengeluaran, Pengaturan, User } from '../types';
import { formatRupiah, formatTanggalIndo, formatTanggalPendek, getTodayDateString } from '../utils/terbilang';

interface LaporanKasViewProps {
  penerimaanList: Penerimaan[];
  pengeluaranList: Pengeluaran[];
  pengaturan: Pengaturan;
  currentUser: User;
  onSavePengeluaran: (item: Pengeluaran) => void;
  onDeletePengeluaran: (id: string) => void;
  onUpdateSaldoAwal: (nominal: number) => void;
}

export const LaporanKasView: React.FC<LaporanKasViewProps> = ({
  penerimaanList,
  pengeluaranList,
  pengaturan,
  currentUser,
  onSavePengeluaran,
  onDeletePengeluaran,
  onUpdateSaldoAwal,
}) => {
  // Modals
  const [isPengeluaranModalOpen, setIsPengeluaranModalOpen] = useState<boolean>(false);
  const [isSaldoModalOpen, setIsSaldoModalOpen] = useState<boolean>(false);

  // Form states
  const [tglOut, setTglOut] = useState<string>(getTodayDateString());
  const [uraianOut, setUraianOut] = useState<string>('');
  const [kategoriOut, setKategoriOut] = useState<string>('Operasional Kas');
  const [nominalOutRaw, setNominalOutRaw] = useState<string>('');
  const [ketOut, setKetOut] = useState<string>('');
  const [saldoAwalInput, setSaldoAwalInput] = useState<string>(String(pengaturan.saldoAwalKas || 0));

  // Calculations
  const saldoAwal = pengaturan.saldoAwalKas || 0;
  const totalPenerimaan = penerimaanList.reduce((sum, p) => sum + p.nominal, 0);
  const totalPengeluaran = pengeluaranList.reduce((sum, k) => sum + k.nominal, 0);
  const saldoAkhir = saldoAwal + totalPenerimaan - totalPengeluaran;

  // Combined Cash Ledger (Buku Kas Umum) sorted chronologically
  const cashLedger = useMemo(() => {
    const entries: {
      id: string;
      tanggal: string;
      uraian: string;
      tipe: 'debit' | 'kredit';
      kategori: string;
      debit: number;
      kredit: number;
      ref: string;
    }[] = [];

    penerimaanList.forEach((p) => {
      entries.push({
        id: p.id,
        tanggal: p.tanggal,
        uraian: `${p.namaPembayar} - ${p.uraian}`,
        tipe: 'debit',
        kategori: p.namaJenis,
        debit: p.nominal,
        kredit: 0,
        ref: p.nomorTransaksi,
      });
    });

    pengeluaranList.forEach((k) => {
      entries.push({
        id: k.id,
        tanggal: k.tanggal,
        uraian: k.uraian,
        tipe: 'kredit',
        kategori: k.kategori,
        debit: 0,
        kredit: k.nominal,
        ref: k.keterangan || 'KAS-OUT',
      });
    });

    entries.sort((a, b) => a.tanggal.localeCompare(b.tanggal));

    // Calculate running balance
    let currentBalance = saldoAwal;
    return entries.map((entry) => {
      currentBalance = currentBalance + entry.debit - entry.kredit;
      return {
        ...entry,
        saldoBerjalan: currentBalance,
      };
    });
  }, [penerimaanList, pengeluaranList, saldoAwal]);

  const handleSavePengeluaranSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nominal = parseInt(nominalOutRaw.replace(/[^0-9]/g, ''), 10) || 0;
    if (nominal <= 0) return;

    const newItem: Pengeluaran = {
      id: `KAS-OUT-${Date.now().toString().slice(-6)}`,
      tanggal: tglOut,
      uraian: uraianOut.trim(),
      kategori: kategoriOut,
      nominal,
      keterangan: ketOut.trim(),
      petugas: currentUser.nama,
      createdAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
    };

    onSavePengeluaran(newItem);
    setIsPengeluaranModalOpen(false);
    setUraianOut('');
    setNominalOutRaw('');
    setKetOut('');
  };

  const handleSaveSaldoAwal = (e: React.FormEvent) => {
    e.preventDefault();
    const nominal = parseInt(saldoAwalInput.replace(/[^0-9]/g, ''), 10) || 0;
    onUpdateSaldoAwal(nominal);
    setIsSaldoModalOpen(false);
  };

  const handleExportExcel = () => {
    const rows = [
      {
        No: '-',
        Tanggal: '-',
        'No. Ref / Bukti': '-',
        'Uraian Transaksi': 'SALDO AWAL KAS',
        Kategori: 'Kas Awal',
        'Penerimaan / Debit (Rp)': 0,
        'Pengeluaran / Kredit (Rp)': 0,
        'Saldo Akhir (Rp)': saldoAwal,
      },
    ];

    cashLedger.forEach((entry, idx) => {
      rows.push({
        No: idx + 1,
        Tanggal: entry.tanggal,
        'No. Ref / Bukti': entry.ref,
        'Uraian Transaksi': entry.uraian,
        Kategori: entry.kategori,
        'Penerimaan / Debit (Rp)': entry.debit,
        'Pengeluaran / Kredit (Rp)': entry.kredit,
        'Saldo Akhir (Rp)': entry.saldoBerjalan,
      } as any);
    });

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Buku Kas Umum');
    XLSX.writeFile(workbook, `Laporan_Kas_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-emerald-100 text-emerald-800 rounded-lg">
              <Wallet className="w-5 h-5" />
            </span>
            <h1 className="text-lg font-bold text-slate-900">
              Laporan Posisi Kas & Saldo Akhir
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Buku Kas Umum (BKU), mutasi penerimaan debit, pengeluaran kas operasional, dan saldo berjalan
          </p>
        </div>

        <div className="flex items-center gap-2">
          {currentUser.role === 'admin' && (
            <button
              onClick={() => setIsSaldoModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs"
            >
              <Settings className="w-3.5 h-3.5 text-slate-500" />
              <span>Atur Saldo Awal</span>
            </button>
          )}

          <button
            onClick={() => setIsPengeluaranModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Catat Pengeluaran</span>
          </button>

          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Ekspor Excel</span>
          </button>
        </div>
      </div>

      {/* 4 Kartu Posisi Kas & Rumus Saldo */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 print:grid-cols-4">
        {/* Saldo Awal */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between text-slate-500 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
              1. Saldo Awal Kas
            </span>
            <div className="p-2 rounded-lg bg-slate-100 text-slate-700">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg sm:text-xl font-mono font-bold text-slate-800 truncate">
            {formatRupiah(saldoAwal)}
          </div>
          <p className="text-[10px] text-slate-500 mt-1">Saldo pembukaan periode</p>
        </div>

        {/* Total Penerimaan */}
        <div className="bg-white p-5 rounded-2xl border border-emerald-200 bg-emerald-50/20 shadow-2xs">
          <div className="flex items-center justify-between text-emerald-800 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              2. Total Penerimaan (+)
            </span>
            <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg sm:text-xl font-mono font-bold text-emerald-800 truncate">
            {formatRupiah(totalPenerimaan)}
          </div>
          <p className="text-[10px] text-emerald-700 mt-1">
            {penerimaanList.length} Transaksi Penerimaan Masuk
          </p>
        </div>

        {/* Total Pengeluaran */}
        <div className="bg-white p-5 rounded-2xl border border-rose-200 bg-rose-50/20 shadow-2xs">
          <div className="flex items-center justify-between text-rose-800 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              3. Total Pengeluaran (-)
            </span>
            <div className="p-2 rounded-lg bg-rose-100 text-rose-700">
              <ArrowUpRight className="w-4 h-4" />
            </div>
          </div>
          <div className="text-lg sm:text-xl font-mono font-bold text-rose-700 truncate">
            {formatRupiah(totalPengeluaran)}
          </div>
          <p className="text-[10px] text-rose-600 mt-1">
            {pengeluaranList.length} Transaksi Operasional
          </p>
        </div>

        {/* Saldo Akhir */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 text-white p-5 rounded-2xl border border-slate-700 shadow-md">
          <div className="flex items-center justify-between text-emerald-400 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider">
              4. Saldo Akhir Kas (=)
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-mono font-bold">
              NETTO
            </span>
          </div>
          <div className="text-lg sm:text-xl font-mono font-bold text-white truncate">
            {formatRupiah(saldoAkhir)}
          </div>
          <p className="text-[10px] text-slate-300 mt-1 font-mono">
            Rumus: Saldo Awal + Masuk - Keluar
          </p>
        </div>
      </div>

      {/* Buku Kas Umum (BKU Ledger Table) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">
              Buku Kas Umum (BKU Mutasi & Saldo Berjalan)
            </h3>
            <p className="text-xs text-slate-500">
              Pencatatan kronologis debit, kredit, dan posisi saldo kas per transaksi
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-3 text-center w-12">No</th>
                <th className="py-3 px-3 w-24">Tanggal</th>
                <th className="py-3 px-3 w-32">No. Referensi</th>
                <th className="py-3 px-4 min-w-[200px]">Uraian Mutasi</th>
                <th className="py-3 px-3 w-28">Kategori</th>
                <th className="py-3 px-3 text-right text-emerald-800">Penerimaan (Debit)</th>
                <th className="py-3 px-3 text-right text-rose-700">Pengeluaran (Kredit)</th>
                <th className="py-3 px-4 text-right font-bold text-slate-900">Saldo Berjalan</th>
                <th className="py-3 px-2 text-center w-12 print:hidden">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {/* Initial Balance Row */}
              <tr className="bg-slate-50/60 font-semibold text-slate-800">
                <td className="py-2.5 px-3 text-center font-mono text-slate-400">-</td>
                <td className="py-2.5 px-3 text-slate-500">-</td>
                <td className="py-2.5 px-3 font-mono text-slate-500">SALDO-AWAL</td>
                <td className="py-2.5 px-4 font-bold text-slate-900">
                  Saldo Awal Pembukaan Kas Kasir / Bendahara
                </td>
                <td className="py-2.5 px-3 text-slate-500">Kas Awal</td>
                <td className="py-2.5 px-3 text-right font-mono text-slate-400">-</td>
                <td className="py-2.5 px-3 text-right font-mono text-slate-400">-</td>
                <td className="py-2.5 px-4 text-right font-mono font-bold text-slate-900">
                  {formatRupiah(saldoAwal)}
                </td>
                <td className="py-2.5 px-2 text-center print:hidden">-</td>
              </tr>

              {cashLedger.map((entry, idx) => (
                <tr key={entry.id} className="hover:bg-slate-50">
                  <td className="py-3 px-3 text-center font-mono text-slate-400">
                    {idx + 1}
                  </td>
                  <td className="py-3 px-3 font-medium text-slate-700 whitespace-nowrap">
                    {formatTanggalPendek(entry.tanggal)}
                  </td>
                  <td className="py-3 px-3 font-mono font-semibold text-slate-800 whitespace-nowrap">
                    {entry.ref}
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-900">
                    {entry.uraian}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                      {entry.kategori}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-emerald-800 whitespace-nowrap">
                    {entry.debit > 0 ? formatRupiah(entry.debit) : '-'}
                  </td>
                  <td className="py-3 px-3 text-right font-mono font-bold text-rose-700 whitespace-nowrap">
                    {entry.kredit > 0 ? formatRupiah(entry.kredit) : '-'}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 whitespace-nowrap bg-slate-50/50">
                    {formatRupiah(entry.saldoBerjalan)}
                  </td>
                  <td className="py-3 px-2 text-center print:hidden">
                    {entry.tipe === 'kredit' && (
                      <button
                        onClick={() => onDeletePengeluaran(entry.id)}
                        title="Hapus Pengeluaran"
                        className="p-1 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-slate-100 font-bold border-t-2 border-slate-800 text-slate-900 text-xs">
                <td colSpan={5} className="py-3 px-4 text-right uppercase">
                  TOTAL KAS MASUK, KELUAR & SALDO AKHIR:
                </td>
                <td className="py-3 px-3 text-right font-mono font-black text-emerald-900">
                  {formatRupiah(totalPenerimaan)}
                </td>
                <td className="py-3 px-3 text-right font-mono font-black text-rose-900">
                  {formatRupiah(totalPengeluaran)}
                </td>
                <td className="py-3 px-4 text-right font-mono font-black text-slate-950 text-sm">
                  {formatRupiah(saldoAkhir)}
                </td>
                <td className="print:hidden"></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Modal Tambah Pengeluaran */}
      {isPengeluaranModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-scale-up space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">
              Catat Pengeluaran Kas Operasional
            </h3>

            <form onSubmit={handleSavePengeluaranSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1 text-[10px]">
                  Tanggal Pengeluaran
                </label>
                <input
                  type="date"
                  required
                  value={tglOut}
                  onChange={(e) => setTglOut(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1 text-[10px]">
                  Uraian / Keperluan Pengeluaran *
                </label>
                <input
                  type="text"
                  required
                  value={uraianOut}
                  onChange={(e) => setUraianOut(e.target.value)}
                  placeholder="Contoh: Pembelian alat tulis kantor & kertas struk"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1 text-[10px]">
                  Kategori Pengeluaran
                </label>
                <select
                  value={kategoriOut}
                  onChange={(e) => setKategoriOut(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="Operasional Kantor">Operasional Kantor</option>
                  <option value="Pemeliharaan">Pemeliharaan & Perlengkapan</option>
                  <option value="Transportasi">Transportasi & Pengiriman</option>
                  <option value="Konsumsi">Konsumsi Rapat / Petugas</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1 text-[10px]">
                  Nominal Pengeluaran (Rp) *
                </label>
                <input
                  type="text"
                  required
                  value={nominalOutRaw ? parseInt(nominalOutRaw, 10).toLocaleString('id-ID') : ''}
                  onChange={(e) => setNominalOutRaw(e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="0"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold text-rose-700"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1 text-[10px]">
                  Keterangan / Penerima Dana
                </label>
                <input
                  type="text"
                  value={ketOut}
                  onChange={(e) => setKetOut(e.target.value)}
                  placeholder="Contoh: Toko Buku Mitra Sejahtera"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsPengeluaranModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold"
                >
                  Simpan Pengeluaran
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Atur Saldo Awal */}
      {isSaldoModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 animate-scale-up space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">
              Atur Saldo Awal Kas
            </h3>
            <form onSubmit={handleSaveSaldoAwal} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 uppercase mb-1 text-[10px]">
                  Nominal Saldo Awal (Rp)
                </label>
                <input
                  type="text"
                  required
                  value={saldoAwalInput ? parseInt(saldoAwalInput, 10).toLocaleString('id-ID') : ''}
                  onChange={(e) => setSaldoAwalInput(e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono font-bold text-slate-900"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSaldoModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 text-white font-bold"
                >
                  Simpan Saldo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
