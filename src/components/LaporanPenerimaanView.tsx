import React, { useState, useMemo } from 'react';
import {
  FileSpreadsheet,
  Printer,
  Download,
  Filter,
  Calendar,
  Building2,
  TrendingUp,
  CreditCard,
  Layers,
  ArrowUpRight,
  ArrowDownRight,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import {
  Penerimaan,
  JenisPenerimaan,
  SumberPenerimaan,
  Pengaturan,
} from '../types';
import {
  formatRupiah,
  formatTanggalIndo,
  formatTanggalPendek,
  getTodayDateString,
} from '../utils/terbilang';

interface LaporanPenerimaanViewProps {
  penerimaanList: Penerimaan[];
  jenisList: JenisPenerimaan[];
  sumberList: SumberPenerimaan[];
  pengaturan: Pengaturan;
}

export const LaporanPenerimaanView: React.FC<LaporanPenerimaanViewProps> = ({
  penerimaanList,
  jenisList,
  sumberList,
  pengaturan,
}) => {
  const currentYear = new Date().getFullYear();
  const currentMonth = String(new Date().getMonth() + 1).padStart(2, '0');

  // Filter States
  const [filterMode, setFilterMode] = useState<'bulan' | 'tahun' | 'custom'>('bulan');
  const [selectedBulan, setSelectedBulan] = useState<string>(currentMonth);
  const [selectedTahun, setSelectedTahun] = useState<string>(String(currentYear));
  const [startDate, setStartDate] = useState<string>(`${currentYear}-${currentMonth}-01`);
  const [endDate, setEndDate] = useState<string>(getTodayDateString());
  const [selectedJenis, setSelectedJenis] = useState<string>('');
  const [selectedSumber, setSelectedSumber] = useState<string>('');
  const [selectedMetode, setSelectedMetode] = useState<string>('');

  // Filtered dataset
  const filteredData = useMemo(() => {
    return penerimaanList.filter((item) => {
      // Period filter
      if (filterMode === 'bulan') {
        const ym = `${selectedTahun}-${selectedBulan}`;
        if (!item.tanggal.startsWith(ym)) return false;
      } else if (filterMode === 'tahun') {
        if (!item.tanggal.startsWith(selectedTahun)) return false;
      } else if (filterMode === 'custom') {
        if (startDate && item.tanggal < startDate) return false;
        if (endDate && item.tanggal > endDate) return false;
      }

      // Metadata filters
      if (selectedJenis && item.idJenis !== selectedJenis && item.namaJenis !== selectedJenis) {
        return false;
      }
      if (selectedSumber && item.idSumber !== selectedSumber && item.namaSumber !== selectedSumber) {
        return false;
      }
      if (selectedMetode && item.metodePembayaran !== selectedMetode) {
        return false;
      }

      return true;
    }).sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  }, [
    penerimaanList,
    filterMode,
    selectedBulan,
    selectedTahun,
    startDate,
    endDate,
    selectedJenis,
    selectedSumber,
    selectedMetode,
  ]);

  // Statistics
  const totalTransaksi = filteredData.length;
  const totalNominal = filteredData.reduce((sum, item) => sum + item.nominal, 0);
  const rataRata = totalTransaksi > 0 ? Math.round(totalNominal / totalTransaksi) : 0;
  const penerimaanTerbesar = totalTransaksi > 0 ? Math.max(...filteredData.map((i) => i.nominal)) : 0;
  const penerimaanTerkecil = totalTransaksi > 0 ? Math.min(...filteredData.map((i) => i.nominal)) : 0;

  // Period label description
  const periodeLabel = useMemo(() => {
    const namaBulanArr = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
    ];
    if (filterMode === 'bulan') {
      const bName = namaBulanArr[parseInt(selectedBulan, 10) - 1] || selectedBulan;
      return `Bulan ${bName} ${selectedTahun}`;
    } else if (filterMode === 'tahun') {
      return `Tahun Anggaran ${selectedTahun}`;
    } else {
      return `${formatTanggalIndo(startDate)} s.d. ${formatTanggalIndo(endDate)}`;
    }
  }, [filterMode, selectedBulan, selectedTahun, startDate, endDate]);

  const handlePrint = () => {
    window.print();
  };

  const handleExportExcel = () => {
    const rows = filteredData.map((item, idx) => ({
      No: idx + 1,
      Tanggal: item.tanggal,
      'No. Transaksi': item.nomorTransaksi,
      'No. Kwitansi': item.nomorKwitansi,
      'Nama Pembayar / Penyetor': item.namaPembayar,
      'Sumber Penerimaan': item.namaSumber,
      'Jenis Penerimaan': item.namaJenis,
      'Uraian Keperluan': item.uraian,
      Metode: item.metodePembayaran,
      'Nominal (Rp)': item.nominal,
      Petugas: item.petugas,
    }));

    // Add summary row
    rows.push({
      No: 'TOTAL',
      Tanggal: '',
      'No. Transaksi': '',
      'No. Kwitansi': '',
      'Nama Pembayar / Penyetor': '',
      'Sumber Penerimaan': '',
      'Jenis Penerimaan': '',
      'Uraian Keperluan': 'TOTAL KESELURUHAN PENERIMAAN',
      Metode: '',
      'Nominal (Rp)': totalNominal,
      Petugas: '',
    } as any);

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Laporan Penerimaan');
    XLSX.writeFile(workbook, `Laporan_Penerimaan_${periodeLabel.replace(/[^a-zA-Z0-9]/g, '_')}.xlsx`);
  };

  return (
    <div className="space-y-6">
      {/* Header (Hidden on print) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-emerald-100 text-emerald-800 rounded-lg">
              <FileSpreadsheet className="w-5 h-5" />
            </span>
            <h1 className="text-lg font-bold text-slate-900">
              Laporan Penerimaan Keuangan
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Rekapitulasi berkala penerimaan kas instansi dengan kop resmi dan tanda tangan
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Ekspor Excel</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md shadow-emerald-700/20 transition-all active:scale-95 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Laporan</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar (Hidden on print) */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl text-xs font-semibold text-slate-600">
            <button
              onClick={() => setFilterMode('bulan')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filterMode === 'bulan' ? 'bg-white text-emerald-800 shadow-xs font-bold' : 'hover:text-slate-900'
              }`}
            >
              Bulanan
            </button>
            <button
              onClick={() => setFilterMode('tahun')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filterMode === 'tahun' ? 'bg-white text-emerald-800 shadow-xs font-bold' : 'hover:text-slate-900'
              }`}
            >
              Tahunan
            </button>
            <button
              onClick={() => setFilterMode('custom')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                filterMode === 'custom' ? 'bg-white text-emerald-800 shadow-xs font-bold' : 'hover:text-slate-900'
              }`}
            >
              Rentang Tanggal
            </button>
          </div>

          <div className="text-xs text-slate-500 font-medium">
            Periode Aktif: <strong className="text-slate-800">{periodeLabel}</strong>
          </div>
        </div>

        {/* Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          {filterMode === 'bulan' && (
            <>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                  Pilih Bulan
                </label>
                <select
                  value={selectedBulan}
                  onChange={(e) => setSelectedBulan(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-800 bg-white"
                >
                  <option value="01">Januari</option>
                  <option value="02">Februari</option>
                  <option value="03">Maret</option>
                  <option value="04">April</option>
                  <option value="05">Mei</option>
                  <option value="06">Juni</option>
                  <option value="07">Juli</option>
                  <option value="08">Agustus</option>
                  <option value="09">September</option>
                  <option value="10">Oktober</option>
                  <option value="11">November</option>
                  <option value="12">Desember</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                  Pilih Tahun
                </label>
                <select
                  value={selectedTahun}
                  onChange={(e) => setSelectedTahun(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-800 bg-white"
                >
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                  <option value="2024">2024</option>
                </select>
              </div>
            </>
          )}

          {filterMode === 'tahun' && (
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                Pilih Tahun
              </label>
              <select
                value={selectedTahun}
                onChange={(e) => setSelectedTahun(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-800 bg-white"
              >
                <option value="2026">2026</option>
                <option value="2025">2025</option>
                <option value="2024">2024</option>
              </select>
            </div>
          )}

          {filterMode === 'custom' && (
            <>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                  Dari Tanggal
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-800"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                  Sampai Tanggal
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-800"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
              Jenis Pos
            </label>
            <select
              value={selectedJenis}
              onChange={(e) => setSelectedJenis(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-800 bg-white"
            >
              <option value="">Semua Jenis</option>
              {jenisList.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.namaJenis}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
              Sumber
            </label>
            <select
              value={selectedSumber}
              onChange={(e) => setSelectedSumber(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-800 bg-white"
            >
              <option value="">Semua Sumber</option>
              {sumberList.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.namaSumber}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
              Metode Bayar
            </label>
            <select
              value={selectedMetode}
              onChange={(e) => setSelectedMetode(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 text-slate-800 bg-white"
            >
              <option value="">Semua Metode</option>
              <option value="Tunai">Tunai</option>
              <option value="Transfer">Transfer</option>
              <option value="QRIS">QRIS</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>
        </div>
      </div>

      {/* 5 Kartu Statistik Ringkasan Laporan (Hidden on print) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 print:hidden">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Total Penerimaan
          </span>
          <div className="text-base sm:text-lg font-mono font-bold text-emerald-800 truncate">
            {formatRupiah(totalNominal)}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Jumlah Transaksi
          </span>
          <div className="text-base sm:text-lg font-mono font-bold text-slate-900">
            {totalTransaksi} Transaksi
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Rata-Rata
          </span>
          <div className="text-base sm:text-lg font-mono font-bold text-slate-800 truncate">
            {formatRupiah(rataRata)}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Terbesar
          </span>
          <div className="text-base sm:text-lg font-mono font-bold text-sky-800 truncate">
            {formatRupiah(penerimaanTerbesar)}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs col-span-2 sm:col-span-1">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
            Terkecil
          </span>
          <div className="text-base sm:text-lg font-mono font-bold text-amber-800 truncate">
            {formatRupiah(penerimaanTerkecil)}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* LAPORAN PRINTABLE CONTAINER (With Official KOP, Table, Signatures) */}
      {/* ========================================================================= */}
      <div
        id="laporan-printable"
        className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-2xs space-y-6 print:p-0 print:border-none print:shadow-none"
      >
        {/* KOP Surat Instansi */}
        <div className="flex items-center gap-4 pb-4 border-b-2 border-slate-800">
          {pengaturan.logo ? (
            <img
              src={pengaturan.logo}
              alt="Logo"
              className="w-16 h-16 object-contain shrink-0"
            />
          ) : (
            <div className="w-14 h-14 rounded-lg bg-emerald-800 text-white flex items-center justify-center font-bold text-xl shrink-0">
              <Building2 className="w-8 h-8" />
            </div>
          )}
          <div className="flex-1 text-center sm:text-left">
            <h2 className="text-sm sm:text-base font-black uppercase tracking-wider text-slate-900 leading-tight">
              {pengaturan.namaInstansi || 'BADAN PENGELOLA KEUANGAN & ASET'}
            </h2>
            <p className="text-xs text-slate-700 font-medium leading-tight mt-0.5">
              {pengaturan.alamat || 'Jl. Perkantoran No. 12, Kompleks Pusat Pemerintahan'}
            </p>
            <p className="text-[10px] text-slate-600 font-mono mt-0.5">
              Telp: {pengaturan.telepon} • Email: {pengaturan.email} • Website: {pengaturan.website}
            </p>
          </div>
        </div>

        {/* Judul Laporan & Periode */}
        <div className="text-center space-y-1">
          <h1 className="text-base sm:text-lg font-black uppercase tracking-wider text-slate-900 underline underline-offset-4">
            LAPORAN REKAPITULASI PENERIMAAN KAS
          </h1>
          <p className="text-xs font-semibold text-slate-700">
            Periode: {periodeLabel}
          </p>
        </div>

        {/* Tabel Data Laporan */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border border-slate-300">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-300 text-slate-800 font-bold uppercase text-[10px]">
                <th className="py-2.5 px-2 text-center border-r border-slate-300 w-10">No</th>
                <th className="py-2.5 px-2.5 border-r border-slate-300 whitespace-nowrap">Tanggal</th>
                <th className="py-2.5 px-2.5 border-r border-slate-300 whitespace-nowrap">No. Transaksi</th>
                <th className="py-2.5 px-3 border-r border-slate-300">Pembayar / Penyetor</th>
                <th className="py-2.5 px-3 border-r border-slate-300">Jenis Pos</th>
                <th className="py-2.5 px-3 border-r border-slate-300">Uraian / Keperluan</th>
                <th className="py-2.5 px-2.5 border-r border-slate-300 text-center">Metode</th>
                <th className="py-2.5 px-3 text-right">Nominal (Rp)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-400 font-medium">
                    Tidak ada transaksi penerimaan pada periode ini.
                  </td>
                </tr>
              ) : (
                filteredData.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="py-2 px-2 text-center font-mono text-slate-500 border-r border-slate-300">
                      {idx + 1}
                    </td>
                    <td className="py-2 px-2.5 whitespace-nowrap text-slate-700 border-r border-slate-300">
                      {formatTanggalPendek(item.tanggal)}
                    </td>
                    <td className="py-2 px-2.5 font-mono font-medium text-slate-800 border-r border-slate-300 whitespace-nowrap">
                      {item.nomorTransaksi}
                    </td>
                    <td className="py-2 px-3 font-semibold text-slate-900 border-r border-slate-300">
                      {item.namaPembayar}
                    </td>
                    <td className="py-2 px-3 text-slate-700 border-r border-slate-300">
                      {item.namaJenis}
                    </td>
                    <td className="py-2 px-3 text-slate-600 border-r border-slate-300">
                      {item.uraian}
                    </td>
                    <td className="py-2 px-2.5 text-center text-slate-700 border-r border-slate-300">
                      {item.metodePembayaran}
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                      {formatRupiah(item.nominal)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {/* TOTAL ROW */}
            <tfoot>
              <tr className="bg-slate-100 font-bold border-t-2 border-slate-800 text-slate-900 text-xs">
                <td colSpan={7} className="py-3 px-4 text-right uppercase tracking-wider border-r border-slate-300">
                  TOTAL KESELURUHAN PENERIMAAN:
                </td>
                <td className="py-3 px-3 text-right font-mono font-black text-emerald-900 text-sm whitespace-nowrap">
                  {formatRupiah(totalNominal)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* Tanda Tangan Pengesahan Laporan */}
        <div className="grid grid-cols-2 gap-8 pt-8 text-xs text-center leading-relaxed">
          {/* Kiri: Mengetahui Pimpinan */}
          <div className="space-y-1">
            <p className="text-slate-600">Mengetahui,</p>
            <p className="font-bold text-slate-900 uppercase">
              {pengaturan.jabatan || 'Kepala Badan Pengelola Keuangan'}
            </p>
            <div className="h-20" />
            <p className="font-bold text-slate-900 underline underline-offset-2">
              {pengaturan.namaPimpinan || 'Drs. H. Bambang Suryono, M.Si.'}
            </p>
            <p className="text-[11px] text-slate-600 font-mono">
              {pengaturan.nipPimpinan ? `NIP. ${pengaturan.nipPimpinan}` : '-'}
            </p>
          </div>

          {/* Kanan: Bendahara Penerima Kas */}
          <div className="space-y-1">
            <p className="text-slate-600">
              {pengaturan.kota || 'Jakarta'}, {formatTanggalIndo(getTodayDateString())}
            </p>
            <p className="font-bold text-slate-900 uppercase">
              Bendahara Penerima Kas
            </p>
            <div className="h-20" />
            <p className="font-bold text-slate-900 underline underline-offset-2">
              {pengaturan.namaBendahara || 'Siti Rahmawati, S.E., Ak.'}
            </p>
            <p className="text-[11px] text-slate-600 font-mono">
              {pengaturan.nipBendahara ? `NIP. ${pengaturan.nipBendahara}` : '-'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
