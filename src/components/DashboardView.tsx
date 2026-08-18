import React from 'react';
import {
  TrendingUp,
  FileText,
  Printer,
  ChevronRight,
  PlusCircle,
  Receipt,
  DollarSign,
  PieChart as PieIcon,
  ArrowUpRight,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { Penerimaan, JenisPenerimaan, Pengaturan, User } from '../types';
import {
  formatRupiah,
  formatAngka,
  getTodayDateString,
} from '../utils/terbilang';

interface DashboardViewProps {
  penerimaanList?: Penerimaan[];
  penerimaan?: Penerimaan[];
  jenisList: JenisPenerimaan[];
  pengaturan: Pengaturan;
  currentUser?: User;
  onNavigate: (page: any) => void;
  onDetail?: (item: Penerimaan) => void;
  onViewDetail?: (item: Penerimaan) => void;
  onPrint?: (item: Penerimaan) => void;
  onPrintReceipt?: (item: Penerimaan) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  penerimaanList,
  penerimaan,
  jenisList,
  pengaturan,
  currentUser,
  onNavigate,
  onDetail,
  onViewDetail,
  onPrint,
  onPrintReceipt,
}) => {
  const dataList: Penerimaan[] = penerimaanList || penerimaan || [];
  const handleDetail = onDetail || onViewDetail || (() => {});
  const handlePrint = onPrint || onPrintReceipt || (() => {});

  const todayStr = getTodayDateString();
  const currentYear = new Date().getFullYear();
  const currentMonth = String(new Date().getMonth() + 1).padStart(2, '0');
  const currentYearMonth = `${currentYear}-${currentMonth}`;

  // Calculations
  const penerimaanHariIni = dataList
    .filter((p) => p.tanggal === todayStr)
    .reduce((sum, p) => sum + p.nominal, 0);

  const penerimaanBulanIni = dataList
    .filter((p) => p.tanggal && p.tanggal.startsWith(currentYearMonth))
    .reduce((sum, p) => sum + p.nominal, 0);

  const totalTransaksi = dataList.length;

  const terbesarItem = dataList.length > 0
    ? [...dataList].sort((a, b) => b.nominal - a.nominal)[0]
    : null;
  const penerimaanTerbesar = terbesarItem ? terbesarItem.nominal : 0;

  const targetBulanIni = pengaturan.targetBulanan || 150000000;
  const persentaseTarget = Math.min(
    100,
    Math.round((penerimaanBulanIni / targetBulanIni) * 100)
  );

  // Data Bulanan (Jan - Des)
  const namaBulanPendek = [
    'JAN', 'FEB', 'MAR', 'APR', 'MEI', 'JUN',
    'JUL', 'AGU', 'SEP', 'OKT', 'NOV', 'DES',
  ];

  const monthlyTotals = Array(12).fill(0);
  dataList.forEach((p) => {
    if (p.tanggal && p.tanggal.startsWith(String(currentYear))) {
      const parts = p.tanggal.split('-');
      const mIdx = parseInt(parts[1], 10) - 1;
      if (mIdx >= 0 && mIdx < 12) {
        monthlyTotals[mIdx] += p.nominal;
      }
    }
  });

  const maxMonthlyVal = Math.max(...monthlyTotals, 5000000);

  // Komposisi Jenis
  const jenisMap: { [key: string]: { name: string; total: number; count: number } } = {};
  dataList.forEach((p) => {
    const key = p.namaJenis || 'Lainnya';
    if (!jenisMap[key]) {
      jenisMap[key] = { name: key, total: 0, count: 0 };
    }
    jenisMap[key].total += p.nominal;
    jenisMap[key].count += 1;
  });

  const jenisArray = Object.values(jenisMap).sort((a, b) => b.total - a.total);
  const totalSemuaPenerimaan = dataList.reduce((s, p) => s + p.nominal, 0) || 1;

  const bentoColors = [
    'bg-blue-600',
    'bg-emerald-500',
    'bg-amber-400',
    'bg-indigo-500',
    'bg-purple-500',
    'bg-slate-400',
  ];

  // Recent transactions (6 items)
  const recentTransactions = [...dataList]
    .sort((a, b) => (b.tanggal || '').localeCompare(a.tanggal || '') || b.id.localeCompare(a.id))
    .slice(0, 6);

  return (
    <div className="space-y-6">
      {/* Top Banner Action (Bento Style) */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse" />
            <h2 className="text-base font-bold text-slate-800 tracking-tight">
              Ringkasan Eksekutif Penerimaan Kas
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Selamat datang, <span className="font-semibold text-slate-800">{currentUser?.nama || 'Petugas'}</span>. Semua sistem pembukuan & cetak kwitansi aktif.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {currentUser?.role !== 'umum' ? (
            <>
              <button
                onClick={() => onNavigate('input')}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-500/20 transition-all active:scale-95 cursor-pointer"
              >
                <PlusCircle className="w-4 h-4" />
                + Input Transaksi Baru
              </button>
              <button
                onClick={() => onNavigate('data')}
                className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
              >
                Data Kas
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <span className="px-3.5 py-2 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 text-xs font-semibold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500" />
              Mode Tinjauan (Viewer)
            </span>
          )}
        </div>
      </div>

      {/* 4 BENTO STAT CARDS (Col-span-1 each on 4-column grid) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Bento Stat 1: Hari Ini */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 flex flex-col justify-between hover:border-slate-300 transition-all">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
              Hari Ini
            </p>
            <h3 className="text-2xl font-black text-slate-800 mt-2 tracking-tight">
              {formatRupiah(penerimaanHariIni)}
            </h3>
          </div>
          <div className="flex items-center text-xs text-emerald-600 font-bold mt-4">
            <span>↑ {dataList.filter((p) => p.tanggal === todayStr).length} Transaksi</span>
            <span className="text-slate-400 font-normal ml-2">hari ini</span>
          </div>
        </div>

        {/* Bento Stat 2: Bulan Ini */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 flex flex-col justify-between hover:border-slate-300 transition-all">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
              Bulan Ini
            </p>
            <h3 className="text-2xl font-black text-slate-800 mt-2 tracking-tight truncate">
              {formatRupiah(penerimaanBulanIni)}
            </h3>
          </div>
          <div className="flex items-center text-xs text-emerald-600 font-bold mt-4">
            <span>↑ {persentaseTarget}%</span>
            <span className="text-slate-400 font-normal ml-2">vs target bulanan</span>
          </div>
        </div>

        {/* Bento Stat 3: Total Transaksi */}
        <div className="bg-white rounded-2xl shadow-xs border border-slate-200 p-5 flex flex-col justify-between hover:border-slate-300 transition-all">
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">
              Total Transaksi
            </p>
            <h3 className="text-2xl font-black text-slate-800 mt-2 tracking-tight">
              {formatAngka(totalTransaksi)}
            </h3>
          </div>
          <div className="flex items-center text-xs text-blue-600 font-bold mt-4">
            <span className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-600 inline-block" />
              Berjalan Lancar
            </span>
          </div>
        </div>

        {/* Bento Stat 4: HERO SOLID BLUE CARD */}
        <div className="bg-blue-600 rounded-2xl shadow-lg shadow-blue-600/25 p-5 flex flex-col justify-between text-white hover:bg-blue-700 transition-all">
          <div>
            <p className="text-[11px] font-bold opacity-80 uppercase tracking-widest text-white">
              Penerimaan Terbesar
            </p>
            <h3 className="text-2xl font-black mt-2 tracking-tight">
              {formatRupiah(penerimaanTerbesar)}
            </h3>
          </div>
          <div className="text-xs opacity-80 truncate font-medium mt-4">
            {terbesarItem ? `${terbesarItem.namaJenis} - ${terbesarItem.namaPembayar}` : 'Belum ada transaksi'}
          </div>
        </div>
      </section>

      {/* MIDDLE BENTO ROW: 2 Cards (Monthly Bar Chart & Composition) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Bento Card 5: Statistik Penerimaan Bulanan (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl shadow-xs border border-slate-200 p-6 flex flex-col justify-between">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h4 className="font-bold text-slate-800 text-sm sm:text-base">
                Statistik Penerimaan Bulanan
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Tahun Anggaran {currentYear}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-600" />
              <span className="text-[11px] text-slate-500 font-medium">Realisasi</span>
              <div className="w-2.5 h-2.5 rounded-full bg-slate-200 ml-2" />
              <span className="text-[11px] text-slate-400 font-medium">Nol</span>
            </div>
          </div>

          {/* Bar Chart Representation with Group Hover */}
          <div className="flex-1 flex items-end justify-between gap-2 sm:gap-4 px-2 pt-10 pb-6 min-h-[220px]">
            {monthlyTotals.map((val, idx) => {
              const heightPct = maxMonthlyVal > 0 ? (val / maxMonthlyVal) * 100 : 0;
              const isCurrent = idx === parseInt(currentMonth, 10) - 1;
              return (
                <div
                  key={idx}
                  className="w-full bg-slate-50 h-36 rounded-t-xl relative group flex flex-col justify-end items-center"
                >
                  {/* Tooltip on hover */}
                  <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-slate-900 text-white text-[10px] font-mono py-1 px-2 rounded-md whitespace-nowrap z-20 pointer-events-none shadow-md">
                    {namaBulanPendek[idx]}: {formatRupiah(val)}
                  </div>

                  <div
                    className={`w-full rounded-t-xl transition-all duration-300 ${
                      isCurrent
                        ? 'bg-blue-600 group-hover:bg-blue-700'
                        : val > 0
                        ? 'bg-blue-400/85 group-hover:bg-blue-600'
                        : 'bg-slate-200'
                    }`}
                    style={{ height: `${Math.max(heightPct, 8)}%` }}
                  />

                  <span
                    className={`absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-bold ${
                      isCurrent ? 'text-blue-600' : 'text-slate-400'
                    }`}
                  >
                    {namaBulanPendek[idx]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bento Card 6: Komposisi Jenis Penerimaan (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl shadow-xs border border-slate-200 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-bold text-slate-800 text-sm sm:text-base">
                Komposisi Jenis Penerimaan
              </h4>
              <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                {jenisArray.length} Kategori
              </span>
            </div>

            <div className="space-y-4 my-2">
              {jenisArray.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-10">
                  Belum ada data penerimaan yang dicatat
                </p>
              ) : (
                jenisArray.slice(0, 5).map((item, idx) => {
                  const percentage = Math.round((item.total / totalSemuaPenerimaan) * 100);
                  const colorClass = bentoColors[idx % bentoColors.length];
                  return (
                    <div key={item.name} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-slate-700 truncate max-w-[180px]">
                          {item.name}
                        </span>
                        <span className="text-slate-500 font-mono">
                          {percentage}%
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                          <div
                            className={`${colorClass} h-full rounded-full transition-all duration-500`}
                            style={{ width: `${Math.max(percentage, 4)}%` }}
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-[10px] text-slate-400">
                        <span>{item.count} transaksi</span>
                        <span className="font-mono font-medium text-slate-600">
                          {formatRupiah(item.total)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {currentUser?.role !== 'umum' && (
            <button
              onClick={() => onNavigate('rekap')}
              className="w-full mt-4 py-2 px-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              Lihat Analisis Detail Rekap
              <ArrowRight className="w-3.5 h-3.5 text-slate-500" />
            </button>
          )}
        </div>
      </section>

      {/* BOTTOM BENTO ROW: Transaksi Penerimaan Terakhir (Full Width Bento Table) */}
      <section className="bg-white rounded-2xl shadow-xs border border-slate-200 overflow-hidden flex flex-col">
        {/* Table Header Bar */}
        <div className="p-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h4 className="font-bold text-slate-800 text-sm sm:text-base">
              Transaksi Penerimaan Terakhir
            </h4>
            <p className="text-xs text-slate-400">
              6 data kas masuk terakhir yang teregistrasi di sistem
            </p>
          </div>
          {currentUser?.role !== 'umum' && (
            <button
              onClick={() => onNavigate('data')}
              className="text-xs font-bold text-blue-600 px-3.5 py-1.5 bg-blue-50 rounded-xl hover:bg-blue-100 transition-colors flex items-center gap-1 cursor-pointer"
            >
              Lihat Semua <span className="font-mono">➔</span>
            </button>
          )}
        </div>

        {/* Bento Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 text-[10px] uppercase font-black text-slate-400 tracking-wider">
                <th className="px-6 py-4">No. Transaksi</th>
                <th className="px-6 py-4">Tanggal</th>
                <th className="px-6 py-4">Pembayar</th>
                <th className="px-6 py-4">Jenis</th>
                <th className="px-6 py-4">Metode</th>
                <th className="px-6 py-4 text-right">Nominal</th>
                <th className="px-6 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-slate-50">
              {recentTransactions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-xs text-slate-400">
                    Belum ada riwayat transaksi. Klik <b>+ Input Transaksi Baru</b> untuk mencatat penerimaan pertama.
                  </td>
                </tr>
              ) : (
                recentTransactions.map((item, idx) => {
                  const isEven = idx % 2 === 0;
                  const badgeColor =
                    idx % 3 === 0
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/60'
                      : idx % 3 === 1
                      ? 'bg-blue-50 text-blue-700 border-blue-200/60'
                      : 'bg-amber-50 text-amber-700 border-amber-200/60';

                  return (
                    <tr
                      key={item.id}
                      className="border-b border-slate-50 hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="px-6 py-3.5 font-mono font-semibold text-blue-600 text-xs">
                        #{item.nomorTransaksi}
                      </td>
                      <td className="px-6 py-3.5 text-slate-500 text-xs whitespace-nowrap">
                        {item.tanggal}
                      </td>
                      <td className="px-6 py-3.5 font-semibold text-slate-800 text-xs max-w-[180px] truncate">
                        {item.namaPembayar}
                      </td>
                      <td className="px-6 py-3.5">
                        <span
                          className={`px-2.5 py-1 text-[10px] font-bold rounded-md border uppercase tracking-wider inline-block ${badgeColor}`}
                        >
                          {item.namaJenis}
                        </span>
                      </td>
                      <td className="px-6 py-3.5 text-slate-500 text-xs">
                        {item.metodePembayaran || 'Tunai'}
                      </td>
                      <td className="px-6 py-3.5 font-bold text-slate-900 text-right text-xs whitespace-nowrap font-mono">
                        {formatRupiah(item.nominal)}
                      </td>
                      <td className="px-6 py-3.5 text-center">
                        <div className="flex gap-2 justify-center">
                          <button
                            onClick={() => handleDetail(item)}
                            title="Lihat Detail Transaksi"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handlePrint(item)}
                            title="Cetak Kwitansi"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                          >
                            <Printer className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
