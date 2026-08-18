import React, { useState, useMemo } from 'react';
import {
  BarChart3,
  Calendar,
  Download,
  Printer,
  TrendingUp,
  Layers,
  Users,
  FileSpreadsheet,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { Penerimaan, JenisPenerimaan, SumberPenerimaan, Pengaturan } from '../types';
import { formatRupiah, formatAngka, formatTanggalIndo } from '../utils/terbilang';

interface RekapPenerimaanViewProps {
  penerimaanList: Penerimaan[];
  jenisList: JenisPenerimaan[];
  sumberList: SumberPenerimaan[];
  pengaturan: Pengaturan;
}

export const RekapPenerimaanView: React.FC<RekapPenerimaanViewProps> = ({
  penerimaanList,
  jenisList,
  sumberList,
  pengaturan,
}) => {
  const [activeTab, setActiveTab] = useState<'bulanan' | 'harian' | 'tahunan' | 'jenis' | 'sumber'>('bulanan');
  const currentYear = new Date().getFullYear();
  const [selectedYear, setSelectedYear] = useState<number>(currentYear);

  // 1. Rekap Bulanan
  const namaBulanLengkap = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];

  const rekapBulananData = useMemo(() => {
    return namaBulanLengkap.map((bulan, idx) => {
      const monthStr = String(idx + 1).padStart(2, '0');
      const ym = `${selectedYear}-${monthStr}`;
      const itemsInMonth = penerimaanList.filter((p) => p.tanggal && p.tanggal.startsWith(ym));
      const total = itemsInMonth.reduce((sum, item) => sum + item.nominal, 0);
      const count = itemsInMonth.length;
      const rataRata = count > 0 ? Math.round(total / count) : 0;

      return {
        bulan,
        monthCode: monthStr,
        jumlahTransaksi: count,
        totalPenerimaan: total,
        rataRata,
      };
    });
  }, [penerimaanList, selectedYear]);

  const maxMonthValue = Math.max(...rekapBulananData.map((b) => b.totalPenerimaan), 1000000);

  // 2. Rekap Harian (Semua tanggal unik pada tahun terpilih)
  const rekapHarianData = useMemo(() => {
    const map: { [key: string]: { tanggal: string; count: number; total: number } } = {};
    penerimaanList.forEach((p) => {
      if (p.tanggal && p.tanggal.startsWith(String(selectedYear))) {
        if (!map[p.tanggal]) {
          map[p.tanggal] = { tanggal: p.tanggal, count: 0, total: 0 };
        }
        map[p.tanggal].count += 1;
        map[p.tanggal].total += p.nominal;
      }
    });

    return Object.values(map).sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  }, [penerimaanList, selectedYear]);

  // 3. Rekap Tahunan
  const rekapTahunanData = useMemo(() => {
    const map: { [key: string]: { tahun: string; count: number; total: number } } = {};
    penerimaanList.forEach((p) => {
      const yr = p.tanggal ? p.tanggal.substring(0, 4) : 'Lainnya';
      if (!map[yr]) {
        map[yr] = { tahun: yr, count: 0, total: 0 };
      }
      map[yr].count += 1;
      map[yr].total += p.nominal;
    });

    return Object.values(map).sort((a, b) => b.tahun.localeCompare(a.tahun));
  }, [penerimaanList]);

  // 4. Rekap Jenis Penerimaan
  const totalAllRevenue = penerimaanList.reduce((s, p) => s + p.nominal, 0) || 1;
  const rekapJenisData = useMemo(() => {
    const map: { [key: string]: { id: string; nama: string; kode: string; count: number; total: number } } = {};
    jenisList.forEach((j) => {
      map[j.id] = { id: j.id, nama: j.namaJenis, kode: j.kode, count: 0, total: 0 };
    });

    penerimaanList.forEach((p) => {
      if (map[p.idJenis]) {
        map[p.idJenis].count += 1;
        map[p.idJenis].total += p.nominal;
      } else {
        const fallbackKey = p.namaJenis || 'Lainnya';
        if (!map[fallbackKey]) {
          map[fallbackKey] = { id: fallbackKey, nama: fallbackKey, kode: '-', count: 0, total: 0 };
        }
        map[fallbackKey].count += 1;
        map[fallbackKey].total += p.nominal;
      }
    });

    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [jenisList, penerimaanList]);

  // 5. Rekap Sumber Penerimaan
  const rekapSumberData = useMemo(() => {
    const map: { [key: string]: { id: string; nama: string; count: number; total: number } } = {};
    sumberList.forEach((s) => {
      map[s.id] = { id: s.id, nama: s.namaSumber, count: 0, total: 0 };
    });

    penerimaanList.forEach((p) => {
      if (map[p.idSumber]) {
        map[p.idSumber].count += 1;
        map[p.idSumber].total += p.nominal;
      } else {
        const fallbackKey = p.namaSumber || 'Umum';
        if (!map[fallbackKey]) {
          map[fallbackKey] = { id: fallbackKey, nama: fallbackKey, count: 0, total: 0 };
        }
        map[fallbackKey].count += 1;
        map[fallbackKey].total += p.nominal;
      }
    });

    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [sumberList, penerimaanList]);

  // Totals for active tab
  const totalTransaksiBulanan = rekapBulananData.reduce((s, b) => s + b.jumlahTransaksi, 0);
  const totalNominalBulanan = rekapBulananData.reduce((s, b) => s + b.totalPenerimaan, 0);

  const handleExportExcel = () => {
    let exportRows: any[] = [];
    let filename = `Rekap_Penerimaan_${activeTab}_${selectedYear}`;

    if (activeTab === 'bulanan') {
      exportRows = rekapBulananData.map((b) => ({
        Bulan: b.bulan,
        'Jumlah Transaksi': b.jumlahTransaksi,
        'Total Penerimaan (Rp)': b.totalPenerimaan,
        'Rata-Rata per Transaksi (Rp)': b.rataRata,
      }));
    } else if (activeTab === 'harian') {
      exportRows = rekapHarianData.map((h) => ({
        Tanggal: h.tanggal,
        'Jumlah Transaksi': h.count,
        'Total Penerimaan (Rp)': h.total,
      }));
    } else if (activeTab === 'tahunan') {
      exportRows = rekapTahunanData.map((t) => ({
        'Tahun Anggaran': t.tahun,
        'Jumlah Transaksi': t.count,
        'Total Penerimaan (Rp)': t.total,
      }));
    } else if (activeTab === 'jenis') {
      exportRows = rekapJenisData.map((j) => ({
        Kode: j.kode,
        'Jenis Penerimaan': j.nama,
        'Jumlah Transaksi': j.count,
        'Total Penerimaan (Rp)': j.total,
        'Persentase Kontribusi': `${Math.round((j.total / totalAllRevenue) * 100)}%`,
      }));
    } else if (activeTab === 'sumber') {
      exportRows = rekapSumberData.map((s) => ({
        'Sumber Penerimaan': s.nama,
        'Jumlah Transaksi': s.count,
        'Total Penerimaan (Rp)': s.total,
      }));
    }

    const worksheet = XLSX.utils.json_to_sheet(exportRows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, `Rekap ${activeTab}`);
    XLSX.writeFile(workbook, `${filename}.xlsx`);
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-emerald-100 text-emerald-800 rounded-lg">
              <BarChart3 className="w-5 h-5" />
            </span>
            <h1 className="text-lg font-bold text-slate-900">
              Rekapitulasi Penerimaan Kas
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Analisis agregat berdasarkan dimensi waktu, jenis pos mata anggaran, dan sumber dana
          </p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-bold bg-white text-slate-800"
          >
            <option value={2026}>Tahun 2026</option>
            <option value={2025}>Tahun 2025</option>
            <option value={2024}>Tahun 2024</option>
          </select>

          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Ekspor Excel</span>
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-1 bg-slate-100 p-1.5 rounded-2xl overflow-x-auto text-xs font-semibold text-slate-600">
        <button
          onClick={() => setActiveTab('bulanan')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
            activeTab === 'bulanan' ? 'bg-white text-emerald-800 shadow-xs font-bold' : 'hover:text-slate-900'
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          Rekap Bulanan
        </button>

        <button
          onClick={() => setActiveTab('harian')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
            activeTab === 'harian' ? 'bg-white text-emerald-800 shadow-xs font-bold' : 'hover:text-slate-900'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          Rekap Harian
        </button>

        <button
          onClick={() => setActiveTab('tahunan')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
            activeTab === 'tahunan' ? 'bg-white text-emerald-800 shadow-xs font-bold' : 'hover:text-slate-900'
          }`}
        >
          <FileSpreadsheet className="w-3.5 h-3.5" />
          Rekap Tahunan
        </button>

        <button
          onClick={() => setActiveTab('jenis')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
            activeTab === 'jenis' ? 'bg-white text-emerald-800 shadow-xs font-bold' : 'hover:text-slate-900'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          Per Jenis Penerimaan
        </button>

        <button
          onClick={() => setActiveTab('sumber')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl whitespace-nowrap transition-all ${
            activeTab === 'sumber' ? 'bg-white text-emerald-800 shadow-xs font-bold' : 'hover:text-slate-900'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          Per Sumber Dana
        </button>
      </div>

      {/* Tab 1: Bulanan Content */}
      {activeTab === 'bulanan' && (
        <div className="space-y-6">
          {/* Visual Chart */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
            <h3 className="text-sm font-bold text-slate-900 mb-1">
              Grafik Komparasi Penerimaan Kas Bulanan (Tahun {selectedYear})
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              Nilai perbandingan nominal penerimaan per bulan
            </p>

            <div className="h-56 flex items-end gap-2 sm:gap-4 pt-6 pb-2 border-b border-slate-100 px-2">
              {rekapBulananData.map((item, idx) => {
                const heightPct = maxMonthValue > 0 ? (item.totalPenerimaan / maxMonthValue) * 100 : 0;
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group relative">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity absolute -top-8 bg-slate-900 text-white text-[10px] font-mono py-1 px-2 rounded-md whitespace-nowrap z-20 pointer-events-none">
                      {item.bulan}: {formatRupiah(item.totalPenerimaan)} ({item.jumlahTransaksi} trx)
                    </div>
                    <div
                      className={`w-full max-w-[40px] rounded-t-md transition-all ${
                        item.totalPenerimaan > 0 ? 'bg-emerald-600 group-hover:bg-emerald-700' : 'bg-slate-100'
                      }`}
                      style={{ height: `${Math.max(heightPct, 4)}%` }}
                    />
                    <span className="mt-2 text-[10px] font-medium text-slate-600">
                      {item.bulan.substring(0, 3)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Table Bulanan */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase text-[10px] tracking-wider">
                  <th className="py-3 px-4 text-center w-14">No</th>
                  <th className="py-3 px-4">Bulan</th>
                  <th className="py-3 px-4 text-center">Jumlah Transaksi</th>
                  <th className="py-3 px-4 text-right">Rata-Rata per Transaksi</th>
                  <th className="py-3 px-4 text-right">Total Penerimaan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rekapBulananData.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="py-3 px-4 text-center font-mono text-slate-400 font-semibold">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {item.bulan} {selectedYear}
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-semibold text-slate-700">
                      {item.jumlahTransaksi} <span className="text-slate-400 font-normal">Trx</span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-600">
                      {formatRupiah(item.rataRata)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-800">
                      {formatRupiah(item.totalPenerimaan)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="bg-slate-100 font-bold border-t-2 border-slate-800 text-slate-900 text-xs">
                  <td colSpan={2} className="py-3 px-4 text-right uppercase">
                    TOTAL KESELURUHAN (TAHUN {selectedYear}):
                  </td>
                  <td className="py-3 px-4 text-center font-mono font-black text-slate-900">
                    {totalTransaksiBulanan} Trx
                  </td>
                  <td className="py-3 px-4 text-right font-mono">
                    {formatRupiah(totalTransaksiBulanan > 0 ? Math.round(totalNominalBulanan / totalTransaksiBulanan) : 0)}
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-black text-emerald-900 text-sm">
                    {formatRupiah(totalNominalBulanan)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* Tab 2: Harian Content */}
      {activeTab === 'harian' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase text-[10px]">
                <th className="py-3 px-4 text-center w-14">No</th>
                <th className="py-3 px-4">Tanggal Penerimaan</th>
                <th className="py-3 px-4 text-center">Jumlah Transaksi</th>
                <th className="py-3 px-4 text-right">Total Penerimaan Kas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rekapHarianData.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-8 text-center text-slate-400">
                    Tidak ada transaksi pada tahun {selectedYear}.
                  </td>
                </tr>
              ) : (
                rekapHarianData.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="py-3 px-4 text-center font-mono text-slate-400 font-semibold">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900">
                      {formatTanggalIndo(item.tanggal)}
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-semibold text-slate-700">
                      {item.count} Trx
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-800">
                      {formatRupiah(item.total)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 3: Tahunan Content */}
      {activeTab === 'tahunan' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase text-[10px]">
                <th className="py-3 px-4 text-center w-14">No</th>
                <th className="py-3 px-4">Tahun Anggaran</th>
                <th className="py-3 px-4 text-center">Jumlah Transaksi</th>
                <th className="py-3 px-4 text-right">Total Penerimaan Kas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rekapTahunanData.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="py-3 px-4 text-center font-mono text-slate-400 font-semibold">
                    {idx + 1}
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    Tahun {item.tahun}
                  </td>
                  <td className="py-3 px-4 text-center font-mono font-semibold text-slate-700">
                    {item.count} Trx
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-emerald-800">
                    {formatRupiah(item.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 4: Jenis Content */}
      {activeTab === 'jenis' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase text-[10px]">
                <th className="py-3 px-4 text-center w-14">No</th>
                <th className="py-3 px-4">Kode Pos</th>
                <th className="py-3 px-4">Nama Jenis Penerimaan</th>
                <th className="py-3 px-4 text-center">Jumlah Transaksi</th>
                <th className="py-3 px-4 text-right">Total Penerimaan</th>
                <th className="py-3 px-4 text-center w-28">Porsi (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rekapJenisData.map((item, idx) => {
                const pct = Math.round((item.total / totalAllRevenue) * 100);
                return (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="py-3 px-4 text-center font-mono text-slate-400 font-semibold">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-600">
                      {item.kode}
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {item.nama}
                    </td>
                    <td className="py-3 px-4 text-center font-mono font-semibold text-slate-700">
                      {item.count} Trx
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-emerald-800">
                      {formatRupiah(item.total)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono">
                        {pct}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 5: Sumber Content */}
      {activeTab === 'sumber' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-700 font-bold uppercase text-[10px]">
                <th className="py-3 px-4 text-center w-14">No</th>
                <th className="py-3 px-4">Sumber Penerimaan Dana</th>
                <th className="py-3 px-4 text-center">Jumlah Transaksi</th>
                <th className="py-3 px-4 text-right">Total Penerimaan Kas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rekapSumberData.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50">
                  <td className="py-3 px-4 text-center font-mono text-slate-400 font-semibold">
                    {idx + 1}
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900">
                    {item.nama}
                  </td>
                  <td className="py-3 px-4 text-center font-mono font-semibold text-slate-700">
                    {item.count} Trx
                  </td>
                  <td className="py-3 px-4 text-right font-mono font-bold text-emerald-800">
                    {formatRupiah(item.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
