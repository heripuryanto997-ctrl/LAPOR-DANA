import React, { useState, useMemo } from 'react';
import {
  Tags,
  Plus,
  Search,
  Edit2,
  Trash2,
  CheckCircle2,
  XCircle,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Layers,
  AlertTriangle,
  X,
  Save,
} from 'lucide-react';
import { JenisPenerimaan, MasterStatus, UserRole } from '../types';

interface MasterJenisViewProps {
  jenisList: JenisPenerimaan[];
  userRole: UserRole;
  onSave: (item: JenisPenerimaan) => void;
  onDelete: (id: string) => void;
}

export const MasterJenisView: React.FC<MasterJenisViewProps> = ({
  jenisList,
  userRole,
  onSave,
  onDelete,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 8;

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<JenisPenerimaan | null>(null);
  const [deleteConfirmItem, setDeleteConfirmItem] = useState<JenisPenerimaan | null>(null);

  // Form states
  const [kode, setKode] = useState<string>('');
  const [namaJenis, setNamaJenis] = useState<string>('');
  const [keterangan, setKeterangan] = useState<string>('');
  const [status, setStatus] = useState<MasterStatus>('aktif');
  const [formError, setFormError] = useState<string>('');

  const filteredList = useMemo(() => {
    return jenisList.filter((item) => {
      if (searchTerm) {
        const q = searchTerm.toLowerCase();
        const match =
          item.kode.toLowerCase().includes(q) ||
          item.namaJenis.toLowerCase().includes(q) ||
          item.keterangan.toLowerCase().includes(q);
        if (!match) return false;
      }
      if (statusFilter && item.status !== statusFilter) {
        return false;
      }
      return true;
    });
  }, [jenisList, searchTerm, statusFilter]);

  const totalPages = Math.ceil(filteredList.length / itemsPerPage) || 1;
  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredList.slice(start, start + itemsPerPage);
  }, [filteredList, currentPage]);

  const handleOpenAdd = () => {
    setEditingItem(null);
    const nextNum = jenisList.length + 1;
    setKode(`JP-${String(nextNum).padStart(2, '0')}`);
    setNamaJenis('');
    setKeterangan('');
    setStatus('aktif');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: JenisPenerimaan) => {
    setEditingItem(item);
    setKode(item.kode);
    setNamaJenis(item.namaJenis);
    setKeterangan(item.keterangan);
    setStatus(item.status);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!kode.trim()) {
      setFormError('Kode jenis penerimaan wajib diisi!');
      return;
    }
    if (!namaJenis.trim()) {
      setFormError('Nama jenis penerimaan wajib diisi!');
      return;
    }

    const itemData: JenisPenerimaan = {
      id: editingItem ? editingItem.id : `JENIS-${Date.now().toString().slice(-6)}`,
      kode: kode.trim().toUpperCase(),
      namaJenis: namaJenis.trim(),
      keterangan: keterangan.trim(),
      status,
      createdAt: editingItem ? editingItem.createdAt : new Date().toISOString().slice(0, 19).replace('T', ' '),
    };

    onSave(itemData);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-emerald-100 text-emerald-800 rounded-lg">
              <Tags className="w-5 h-5" />
            </span>
            <h1 className="text-lg font-bold text-slate-900">
              Master Jenis Penerimaan
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Daftar pos mata anggaran dan kategori penerimaan kas resmi instansi
          </p>
        </div>

        {userRole === 'admin' && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            + Tambah Jenis Pos
          </button>
        )}
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Cari kode, nama jenis, uraian..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="px-3 py-2 rounded-xl border border-slate-300 text-slate-700 font-medium bg-white"
          >
            <option value="">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="nonaktif">Nonaktif</option>
          </select>

          {(searchTerm || statusFilter) && (
            <button
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('');
                setCurrentPage(1);
              }}
              className="p-2 rounded-xl text-slate-500 hover:bg-slate-100"
              title="Reset"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Table Content */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4 text-center w-12">No</th>
                <th className="py-3 px-4 w-28">Kode Pos</th>
                <th className="py-3 px-4 min-w-[160px]">Nama Jenis Penerimaan</th>
                <th className="py-3 px-4 min-w-[240px]">Keterangan</th>
                <th className="py-3 px-4 text-center w-28">Status</th>
                <th className="py-3 px-4 text-center w-28">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedList.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-slate-400">
                    Tidak ada data jenis penerimaan yang sesuai.
                  </td>
                </tr>
              ) : (
                paginatedList.map((item, idx) => {
                  const globalIdx = (currentPage - 1) * itemsPerPage + idx + 1;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 text-center font-mono text-slate-400 font-semibold">
                        {globalIdx}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-800">
                        {item.kode}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {item.namaJenis}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {item.keterangan || '-'}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                            item.status === 'aktif'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-slate-100 text-slate-500 border border-slate-200'
                          }`}
                        >
                          {item.status === 'aktif' ? (
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <XCircle className="w-3 h-3 text-slate-400" />
                          )}
                          {item.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(item)}
                            title="Edit Jenis"
                            className="p-1.5 rounded-lg text-slate-600 hover:text-indigo-700 hover:bg-indigo-50 transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          {userRole === 'admin' && (
                            <button
                              onClick={() => setDeleteConfirmItem(item)}
                              title="Hapus Jenis"
                              className="p-1.5 rounded-lg text-slate-600 hover:text-rose-700 hover:bg-rose-50 transition-colors"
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

        {/* Pagination */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
          <span>
            Menampilkan {filteredList.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} -{' '}
            {Math.min(currentPage * itemsPerPage, filteredList.length)} dari {filteredList.length} data
          </span>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-2.5 font-bold text-slate-800">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="p-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Modal Add / Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-scale-up space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingItem ? 'Edit Jenis Penerimaan' : 'Tambah Jenis Penerimaan Baru'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleSaveSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                  Kode Pos *
                </label>
                <input
                  type="text"
                  required
                  value={kode}
                  onChange={(e) => setKode(e.target.value)}
                  placeholder="Contoh: JP-07"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono uppercase focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                  Nama Jenis Penerimaan *
                </label>
                <input
                  type="text"
                  required
                  value={namaJenis}
                  onChange={(e) => setNamaJenis(e.target.value)}
                  placeholder="Contoh: Retribusi Parkir Khusus"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                  Keterangan / Rincian Pos
                </label>
                <textarea
                  rows={3}
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  placeholder="Keterangan singkat tentang peruntukan penerimaan..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 uppercase tracking-wider mb-1 text-[11px]">
                  Status Pos Penerimaan
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as MasterStatus)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="aktif">Aktif (Dapat dipilih saat input kas)</option>
                  <option value="nonaktif">Nonaktif (Diarsipkan)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs cursor-pointer"
                >
                  <Save className="w-3.5 h-3.5" />
                  Simpan Pos
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 animate-scale-up space-y-3">
            <div className="flex items-center gap-2.5 text-rose-600">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="font-bold text-slate-900 text-sm">Hapus Jenis Pos?</h3>
            </div>
            <p className="text-xs text-slate-600">
              Anda yakin ingin menghapus jenis pos <strong className="text-slate-900">{deleteConfirmItem.namaJenis}</strong> ({deleteConfirmItem.kode})?
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmItem(null)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  onDelete(deleteConfirmItem.id);
                  setDeleteConfirmItem(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold shadow-xs"
              >
                Ya, Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
