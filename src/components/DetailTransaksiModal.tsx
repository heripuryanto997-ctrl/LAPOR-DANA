import React from 'react';
import {
  X,
  Printer,
  Edit2,
  Calendar,
  CreditCard,
  Building,
  User as UserIcon,
  Layers,
  FileCheck,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { Penerimaan, Pengaturan, UserRole } from '../types';
import { formatRupiah, terbilang, formatTanggalIndo } from '../utils/terbilang';

interface DetailTransaksiModalProps {
  item: Penerimaan | null;
  pengaturan: Pengaturan;
  userRole?: UserRole;
  onClose: () => void;
  onEdit: (item: Penerimaan) => void;
  onPrint: (item: Penerimaan) => void;
}

export const DetailTransaksiModal: React.FC<DetailTransaksiModalProps> = ({
  item,
  pengaturan,
  userRole,
  onClose,
  onEdit,
  onPrint,
}) => {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 animate-scale-up space-y-5">
        {/* Header Modal */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                Detail Transaksi Penerimaan
              </h3>
              <p className="text-xs text-slate-500 font-mono">
                {item.nomorTransaksi}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nominal Highlight Box */}
        <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-800 to-teal-800 text-white shadow-md space-y-1">
          <div className="flex items-center justify-between text-xs text-emerald-200">
            <span>JUMLAH DITERIMA</span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-700/80 text-white text-[10px] font-bold">
              LUNAS / TERCATAT
            </span>
          </div>
          <div className="text-2xl font-mono font-bold tracking-tight">
            {formatRupiah(item.nominal)}
          </div>
          <p className="text-xs text-emerald-100 italic pt-1 font-serif">
            &ldquo;{terbilang(item.nominal)}&rdquo;
          </p>
        </div>

        {/* Field Details Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-slate-400 font-medium block mb-0.5">Nomor Kwitansi</span>
            <span className="font-mono font-bold text-slate-800">{item.nomorKwitansi}</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-slate-400 font-medium block mb-0.5">Tanggal Penerimaan</span>
            <span className="font-semibold text-slate-800">{formatTanggalIndo(item.tanggal)}</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-slate-400 font-medium block mb-0.5">Nama Pembayar / Penyetor</span>
            <span className="font-bold text-slate-900">{item.namaPembayar}</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-slate-400 font-medium block mb-0.5">Sumber Penerimaan</span>
            <span className="font-semibold text-slate-800">{item.namaSumber}</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-slate-400 font-medium block mb-0.5">Jenis / Pos Penerimaan</span>
            <span className="font-bold text-emerald-800">{item.namaJenis}</span>
          </div>

          <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-slate-400 font-medium block mb-0.5">Metode Pembayaran</span>
            <span className="font-semibold text-slate-800">{item.metodePembayaran}</span>
          </div>

          <div className="sm:col-span-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
            <span className="text-slate-400 font-medium block mb-0.5">Uraian / Keperluan</span>
            <p className="text-slate-800 font-medium">{item.uraian}</p>
          </div>

          {item.keterangan && (
            <div className="sm:col-span-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
              <span className="text-slate-400 font-medium block mb-0.5">Keterangan / Ref Tambahan</span>
              <p className="text-slate-700">{item.keterangan}</p>
            </div>
          )}

          <div className="sm:col-span-2 flex items-center justify-between text-[11px] text-slate-500 pt-1">
            <span>Petugas: <strong className="text-slate-700">{item.petugas}</strong></span>
            <span>Dibuat: {item.createdAt}</span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
          {userRole !== 'umum' && (
            <button
              onClick={() => {
                onClose();
                onEdit(item);
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
              Edit Transaksi
            </button>
          )}

          <button
            onClick={() => {
              onClose();
              onPrint(item);
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Cetak Kwitansi
          </button>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
