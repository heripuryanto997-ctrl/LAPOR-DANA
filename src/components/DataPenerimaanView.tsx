import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Download,
  FileSpreadsheet,
  FileText,
  Edit2,
  Trash2,
  Printer,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Layers,
  AlertTriangle,
} from 'lucide-react';
import * as XLSX from 'xlsx';
import {
  Penerimaan,
  JenisPenerimaan,
  SumberPenerimaan,
  MetodePembayaran,
  UserRole,
  ActivePage,
} from '../types';
import {
  formatRupiah,
  formatTanggalIndo,
  formatTanggalPendek,
} from '../utils/terbilang';

interface DataPenerimaanViewProps {
  penerimaanList: Penerimaan[];
  jenisList: JenisPenerimaan[];
  sumberList?: SumberPenerimaan[];
  userRole: UserRole;
  onNavigate?: (page: any) => void;
  onAddNew?: () => void;
  onViewDetail?: (item: Penerimaan) => void;
  onDetail?: (item: Penerimaan) => void;
  onEdit: (item: Penerimaan) => void;
  onDelete: (id: string) => void;
  onPrintReceipt?: (item: Penerimaan) => void;
  onPrint?: (item: Penerimaan) => void;
}

export const DataPenerimaanView: React.FC<DataPenerimaanViewProps> = ({
  penerimaanList,
  jenisList,
  sumberList = [],
  userRole,
  onNavigate,
  onAddNew,
  onViewDetail,
  onDetail,
  onEdit,
  onDelete,
  onPrintReceipt,
  onPrint,
}) => {
  const handleDetail = onDetail || onViewDetail || (() => {});
  const handlePrint = onPrint || onPrintReceipt || (() => {});
  const handleAdd = onAddNew || (() => onNavigate && onNavigate('input'));

  // State Filters
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [filterStartDate, setFilterStartDate] = useState<string>('');
  const [filterEndDate, setFilterEndDate] = useState<string>('');
  const [filterBulan, setFilterBulan] = useState<string>('');
  const [filterTahun, setFilterTahun] = useState<string>('');
  const [filterJenis, setFilterJenis] = useState<string>('');
  const [filterSumber, setFilterSumber] = useState<string>('');
  const [filterMetode, setFilterMetode] = useState<string>('');

  // Sorting & Pagination
  const [sortField, setSortField] = useState<'tanggal' | 'nominal' | 'namaPembayar' | 'nomorTransaksi'>('tanggal');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [itemsPerPage, setItemsPerPage] = useState<number>(10);

  // Delete Confirmation Modal
  const [deleteConfirmItem, setDeleteConfirmItem] = useState<Penerimaan | null>(null);

  // Unique Years available from data
  const availableYears = useMemo(() => {
    const years = new Set<string>();
    penerimaanList.forEach((p) => {
      if (p.tanggal) {
        years.add(p.tanggal.slice(0, 4));
      }
    });
    return Array.from(years).sort().reverse();
  }, [penerimaanList]);

  // Filtered and Sorted Data
  const filteredList = useMemo(() => {
    return penerimaanList.filter((item) => {
      // 1. Search Query
      if (searchTerm.trim()) {
        const q = searchTerm.toLowerCase();
        const match =
          item.nomorTransaksi.toLowerCase().includes(q) ||
          item.nomorKwitansi.toLowerCase().includes(q) ||
          item.namaPembayar.toLowerCase().includes(q) ||
          item.namaJenis.toLowerCase().includes(q) ||
          item.namaSumber.toLowerCase().includes(q) ||
          item.uraian.toLowerCase().includes(q) ||
          (item.petugas && item.petugas.toLowerCase().includes(q));
        if (!match) return false;
      }

      // 2. Date Range
      if (filterStartDate && item.tanggal < filterStartDate) return false;
      if (filterEndDate && item.tanggal > filterEndDate) return false;

      // 3. Month & Year
      if (filterBulan && item.tanggal) {
        const parts = item.tanggal.split('-');
        if (parts[1] !== filterBulan) return false;
      }
      if (filterTahun && item.tanggal) {
        const parts = item.tanggal.split('-');
        if (parts[0] !== filterTahun) return false;
      }

      // 4. Jenis
      if (filterJenis && item.idJenis !== filterJenis && item.namaJenis !== filterJenis) return false;

      // 5. Sumber
      if (filterSumber && item.idSumber !== filterSumber && item.namaSumber !== filterSumber) return false;

      // 6. Metode
      if (filterMetode && item.metodePembayaran !== filterMetode) return false;

      return true;
    });
  }, [
    penerimaanList,
    searchTerm,
    filterStartDate,
    filterEndDate,
    filterBulan,
    filterTahun,
    filterJenis,
    filterSumber,
    filterMetode,
  ]);

  const sortedList = useMemo(() => {
    return [...filteredList].sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];

      if (sortField === 'nominal') {
        return sortDirection === 'asc' ? valA - valB : valB - valA;
      }
      if (typeof valA === 'string') {
        return sortDirection === 'asc'
          ? valA.localeCompare(valB)
          : valB.localeCompare(valA);
      }
      return 0;
    });
  }, [filteredList, sortField, sortDirection]);

  // Statistics from filtered data
  const totalNominalFiltered = useMemo(() => {
    return filteredList.reduce((sum, item) => sum + item.nominal, 0);
  }, [filteredList]);

  // Pagination calculation
  const totalPages = Math.ceil(sortedList.length / itemsPerPage) || 1;
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sortedList.slice(start, start + itemsPerPage);
  }, [sortedList, currentPage, itemsPerPage]);

  const handleSort = (field: 'tanggal' | 'nominal' | 'namaPembayar' | 'nomorTransaksi') => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const resetAllFilters = () => {
    setSearchTerm('');
    setFilterStartDate('');
    setFilterEndDate('');
    setFilterBulan('');
    setFilterTahun('');
    setFilterJenis('');
    setFilterSumber('');
    setFilterMetode('');
    setCurrentPage(1);
  };

  const handleExportExcel = () => {
    const exportData = filteredList.map((item, idx) => ({
      No: idx + 1,
      'No Transaksi': item.nomorTransaksi,
      'No Kwitansi': item.nomorKwitansi,
      Tanggal: item.tanggal,
      'Nama Pembayar': item.namaPembayar,
      'Sumber Penerimaan': item.namaSumber,
      'Jenis Penerimaan': item.namaJenis,
      'Uraian Pembayaran': item.uraian,
      Metode: item.metodePembayaran,
      'Nominal (Rp)': item.nominal,
      Petugas: item.petugas || '-',
      Keterangan: item.keterangan || '-',
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Penerimaan');

    // Auto-fit column width
    const max_width = exportData.reduce((w, r) => Math.max(w, r['Uraian Pembayaran']?.length || 10), 10);
    worksheet['!cols'] = [
      { wch: 5 },
      { wch: 15 },
      { wch: 15 },
      { wch: 12 },
      { wch: 25 },
      { wch: 20 },
      { wch: 20 },
      { wch: max_width + 2 },
      { wch: 10 },
      { wch: 16 },
      { wch: 15 },
      { wch: 20 },
    ];

    XLSX.writeFile(workbook, `Data_Penerimaan_Keuangan_${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  return (
    <div className="space-y-6">
      {/* Bento Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
            <h1 className="text-base sm:text-lg font-bold text-slate-800 tracking-tight">
              Tabel Data & Transaksi Kas Masuk
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Pencarian komprehensif, multi-filter, ekspor Excel, dan cetak ulang kwitansi resmi
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportExcel}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
            title="Download Spreadsheet Excel (.xlsx)"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Ekspor Excel</span>
          </button>

          <button
            onClick={handleAdd}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/25 transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Input Transaksi Baru</span>
          </button>
        </div>
      </div>

      {/* Bento Filter & Search Controls */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        {/* Row 1: Search & Reset */}
        <div className="flex flex-col md:flex-row gap-3 items-center justify-between">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Cari transaksi, pembayar, kwitansi, uraian..."
              className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-300 text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto justify-end">
            <button
              onClick={resetAllFilters}
              className="flex items-center gap-1 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Filter
            </button>
          </div>
        </div>

        {/* Row 2: Deep Filters Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-3 border-t border-slate-100 text-xs">
          {/* Dari Tanggal */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
              Dari Tanggal
            </label>
            <input
              type="date"
              value={filterStartDate}
              onChange={(e) => {
                setFilterStartDate(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-800 text-xs font-medium"
            />
          </div>

          {/* Sampai Tanggal */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
              Sampai Tanggal
            </label>
            <input
              type="date"
              value={filterEndDate}
              onChange={(e) => {
                setFilterEndDate(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-800 text-xs font-medium"
            />
          </div>

          {/* Filter Bulan */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
              Bulan
            </label>
            <select
              value={filterBulan}
              onChange={(e) => {
                setFilterBulan(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-800 text-xs bg-white font-medium"
            >
              <option value="">Semua Bulan</option>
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

          {/* Filter Tahun */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
              Tahun
            </label>
            <select
              value={filterTahun}
              onChange={(e) => {
                setFilterTahun(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-800 text-xs bg-white font-medium"
            >
              <option value="">Semua Tahun</option>
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Jenis */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
              Jenis Penerimaan
            </label>
            <select
              value={filterJenis}
              onChange={(e) => {
                setFilterJenis(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-800 text-xs bg-white font-medium"
            >
              <option value="">Semua Jenis</option>
              {jenisList.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.namaJenis}
                </option>
              ))}
            </select>
          </div>

          {/* Filter Metode */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
              Metode Bayar
            </label>
            <select
              value={filterMetode}
              onChange={(e) => {
                setFilterMetode(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-slate-800 text-xs bg-white font-medium"
            >
              <option value="">Semua Metode</option>
              <option value="Tunai">Tunai</option>
              <option value="Transfer">Transfer</option>
              <option value="QRIS">QRIS</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>
        </div>

        {/* Filter Summary Bento Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
          <div className="flex items-center gap-3">
            <span className="text-slate-500">
              Ditemukan <b>{filteredList.length}</b> data transaksi
            </span>
            <span className="text-slate-300">|</span>
            <span className="text-slate-700">
              Total Nominal:{' '}
              <b className="text-blue-600 font-mono font-bold">
                {formatRupiah(totalNominalFiltered)}
              </b>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-slate-400">Tampilkan per halaman:</span>
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-2 py-1 text-xs rounded-lg border border-slate-200 bg-white"
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bento Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 text-[10px] uppercase font-black text-slate-400 tracking-wider border-b border-slate-200">
                <th className="px-5 py-4 w-12 text-center">No</th>
                <th
                  onClick={() => handleSort('tanggal')}
                  className="px-5 py-4 cursor-pointer hover:text-slate-800 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>Tanggal</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('nomorTransaksi')}
                  className="px-5 py-4 cursor-pointer hover:text-slate-800 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>No. Transaksi / Kwitansi</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('namaPembayar')}
                  className="px-5 py-4 cursor-pointer hover:text-slate-800 transition-colors"
                >
                  <div className="flex items-center gap-1">
                    <span>Nama Pembayar</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="px-5 py-4">Jenis & Sumber</th>
                <th className="px-5 py-4">Uraian</th>
                <th className="px-5 py-4">Metode</th>
                <th
                  onClick={() => handleSort('nominal')}
                  className="px-5 py-4 text-right cursor-pointer hover:text-slate-800 transition-colors"
                >
                  <div className="flex items-center justify-end gap-1">
                    <span>Nominal (Rp)</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="px-5 py-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="text-xs divide-y divide-slate-50">
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-slate-400">
                    <p className="font-semibold text-slate-600">Tidak ada transaksi yang cocok</p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      Coba sesuaikan kata kunci pencarian atau bersihkan filter tanggal
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedData.map((item, idx) => {
                  const globalIdx = (currentPage - 1) * itemsPerPage + idx + 1;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/70 transition-colors border-b border-slate-50"
                    >
                      <td className="px-5 py-3.5 text-center font-mono text-slate-400">
                        {globalIdx}
                      </td>
                      <td className="px-5 py-3.5 font-medium text-slate-600 whitespace-nowrap">
                        {item.tanggal}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-mono font-bold text-blue-600">
                          #{item.nomorTransaksi}
                        </p>
                        <p className="font-mono text-[10px] text-slate-400">
                          {item.nomorKwitansi}
                        </p>
                      </td>
                      <td className="px-5 py-3.5 font-bold text-slate-900 max-w-[180px] truncate">
                        {item.namaPembayar}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-blue-50 text-blue-700 border border-blue-200/50 block w-fit truncate max-w-[160px]">
                          {item.namaJenis}
                        </span>
                        <span className="text-[10px] text-slate-400 mt-0.5 block truncate max-w-[160px]">
                          {item.namaSumber}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600 max-w-[200px] truncate">
                        {item.uraian}
                      </td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`px-2 py-0.5 text-[10px] font-semibold rounded-md ${
                            item.metodePembayaran === 'Tunai'
                              ? 'bg-emerald-50 text-emerald-700'
                              : item.metodePembayaran === 'QRIS'
                              ? 'bg-purple-50 text-purple-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {item.metodePembayaran}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono font-bold text-slate-900 whitespace-nowrap">
                        {formatRupiah(item.nominal)}
                      </td>
                      <td className="px-5 py-3.5 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleDetail(item)}
                            title="Lihat Detail Transaksi"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                          >
                            <FileText className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handlePrint(item)}
                            title="Cetak Kwitansi"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                          >
                            <Printer className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => onEdit(item)}
                            title="Edit Transaksi"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          {userRole === 'admin' && (
                            <button
                              onClick={() => setDeleteConfirmItem(item)}
                              title="Hapus Transaksi"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Bento Table Pagination */}
        <div className="p-4 bg-slate-50/70 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <p className="text-slate-500">
            Menampilkan <b>{paginatedData.length}</b> dari <b>{sortedList.length}</b> data
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-semibold text-slate-700">
              Halaman {currentPage} dari {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmItem && (
        <div className="fixed inset-0 bg-slate-950/60 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-scaleUp">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-xl bg-rose-100 flex items-center justify-center font-bold">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  Konfirmasi Hapus Transaksi
                </h3>
                <p className="text-[11px] text-slate-500">Tindakan ini tidak dapat dibatalkan</p>
              </div>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Apakah Anda yakin ingin menghapus data transaksi{' '}
              <b className="font-mono text-slate-900">#{deleteConfirmItem.nomorTransaksi}</b> atas
              nama <b>{deleteConfirmItem.namaPembayar}</b> senilai{' '}
              <b className="text-rose-700">{formatRupiah(deleteConfirmItem.nominal)}</b>?
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeleteConfirmItem(null)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={() => {
                  onDelete(deleteConfirmItem.id);
                  setDeleteConfirmItem(null);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-colors"
              >
                Ya, Hapus Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
