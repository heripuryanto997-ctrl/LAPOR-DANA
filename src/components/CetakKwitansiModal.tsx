import React from 'react';
import {
  X,
  Printer,
  Building2,
  CheckCircle,
  Download,
  Share2,
} from 'lucide-react';
import { Penerimaan, Pengaturan } from '../types';
import {
  formatRupiah,
  terbilang,
  formatTanggalIndo,
} from '../utils/terbilang';

interface CetakKwitansiModalProps {
  item: Penerimaan | null;
  pengaturan: Pengaturan;
  onClose: () => void;
}

export const CetakKwitansiModal: React.FC<CetakKwitansiModalProps> = ({
  item,
  pengaturan,
  onClose,
}) => {
  if (!item) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto print:p-0 print:bg-white print:static">
      <div className="bg-white rounded-2xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 animate-scale-up space-y-6 print:shadow-none print:border-none print:p-0 print:max-w-none">
        {/* Modal Controls (Hidden when printing) */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 print:hidden">
          <div>
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">
              Pratinjau Cetak Kwitansi Resmi
            </h3>
            <p className="text-xs text-slate-500">
              Format cetak standar A5/A4 siap cetak & arsip kas
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-md shadow-emerald-700/20 transition-all active:scale-95 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Cetak / Print
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* KWITANSI PAPER CANVAS (Identical in Print & Preview) */}
        {/* ========================================================================= */}
        <div
          id="kwitansi-printable"
          className="bg-white p-6 sm:p-8 border-2 border-slate-800 rounded-lg text-slate-900 space-y-5 font-sans relative print:border-2 print:border-black print:rounded-none print:p-6"
        >
          {/* Subtle Watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none">
            <span className="text-7xl font-black uppercase transform -rotate-12">
              LUNAS / SAH
            </span>
          </div>

          {/* 1. KOP SURAT INSTANSI */}
          <div className="flex items-center gap-4 pb-3 border-b-2 border-slate-800">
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
              <p className="text-[11px] text-slate-700 font-medium leading-tight mt-0.5">
                {pengaturan.alamat || 'Jl. Perkantoran No. 12, Kompleks Pusat Pemerintahan'}
              </p>
              <p className="text-[10px] text-slate-600 font-mono mt-0.5">
                Telp: {pengaturan.telepon} • Email: {pengaturan.email}
              </p>
            </div>
          </div>

          {/* 2. HEADER KWITANSI */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-dashed border-slate-300 pb-3">
            <div>
              <span className="text-xs font-mono font-semibold text-slate-500">
                NO. TRANSAKSI: <strong className="text-slate-800">{item.nomorTransaksi}</strong>
              </span>
            </div>
            <div className="text-center sm:text-right">
              <h1 className="text-base sm:text-lg font-black uppercase tracking-widest text-emerald-900 underline underline-offset-4">
                KWITANSI PENERIMAAN
              </h1>
              <p className="text-xs font-mono font-bold text-slate-800 mt-0.5">
                NO: {item.nomorKwitansi}
              </p>
            </div>
          </div>

          {/* 3. BODY KWITANSI */}
          <div className="space-y-3 text-xs leading-relaxed">
            {/* Telah Diterima Dari */}
            <div className="grid grid-cols-12 gap-2 items-baseline">
              <div className="col-span-4 sm:col-span-3 text-slate-600 font-semibold uppercase text-[11px]">
                Telah Diterima Dari
              </div>
              <div className="col-span-8 sm:col-span-9 font-bold text-slate-900 border-b border-dotted border-slate-400 pb-0.5 text-sm">
                : {item.namaPembayar}
              </div>
            </div>

            {/* Uang Sejumlah (Terbilang) */}
            <div className="grid grid-cols-12 gap-2 items-baseline">
              <div className="col-span-4 sm:col-span-3 text-slate-600 font-semibold uppercase text-[11px]">
                Uang Sejumlah
              </div>
              <div className="col-span-8 sm:col-span-9 font-serif italic text-slate-800 bg-slate-50/80 p-2 rounded-sm border border-slate-200">
                : &ldquo;{terbilang(item.nominal)}&rdquo;
              </div>
            </div>

            {/* Untuk Pembayaran */}
            <div className="grid grid-cols-12 gap-2 items-baseline">
              <div className="col-span-4 sm:col-span-3 text-slate-600 font-semibold uppercase text-[11px]">
                Untuk Pembayaran
              </div>
              <div className="col-span-8 sm:col-span-9 text-slate-900 border-b border-dotted border-slate-400 pb-0.5 font-medium">
                : {item.uraian}
              </div>
            </div>

            {/* Pos Penerimaan & Metode */}
            <div className="grid grid-cols-12 gap-2 items-baseline">
              <div className="col-span-4 sm:col-span-3 text-slate-600 font-semibold uppercase text-[11px]">
                Pos & Metode
              </div>
              <div className="col-span-8 sm:col-span-9 text-slate-800 border-b border-dotted border-slate-400 pb-0.5">
                : <strong className="text-emerald-800">{item.namaJenis}</strong> (Melalui {item.metodePembayaran}
                {item.keterangan ? ` - Ref: ${item.keterangan}` : ''})
              </div>
            </div>
          </div>

          {/* 4. TOTAL NOMINAL BOX & TANDA TANGAN */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end pt-3 border-t border-dashed border-slate-300">
            {/* Kotak Nominal Rupiah */}
            <div className="sm:col-span-5 bg-slate-100 border-2 border-slate-800 p-3 rounded-md">
              <span className="text-[10px] uppercase font-bold text-slate-600 block">
                Jumlah Penerimaan :
              </span>
              <span className="text-base sm:text-lg font-mono font-black text-slate-900 tracking-tight">
                {formatRupiah(item.nominal)}
              </span>
            </div>

            {/* Tanda Tangan Block */}
            <div className="sm:col-span-7 text-right text-xs space-y-1">
              <p className="text-slate-700">
                {pengaturan.kota || 'Jakarta'}, {formatTanggalIndo(item.tanggal)}
              </p>
              <p className="text-[11px] font-semibold text-slate-600 uppercase">
                Petugas Penerima Kas,
              </p>
              <div className="h-16 flex items-center justify-end pr-6">
                <span className="text-[10px] font-mono text-emerald-800/40 uppercase border border-dashed border-emerald-800/30 px-2 py-1 rounded-sm">
                  [ CAP / TTD RESMI ]
                </span>
              </div>
              <p className="font-bold text-slate-900 underline underline-offset-2">
                ( {item.petugas || pengaturan.namaBendahara} )
              </p>
              <p className="text-[10px] text-slate-500 font-mono">
                {pengaturan.nipBendahara ? `NIP. ${pengaturan.nipBendahara}` : 'Petugas Loket Penerimaan'}
              </p>
            </div>
          </div>

          {/* Lembar Distribusi Footer */}
          <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[9px] text-slate-500 font-mono">
            <span>* Lembar 1: Penyetor | Lembar 2: Arsip Bendahara Kas</span>
            <span>Dicetak secara otomatis pada: {new Date().toLocaleDateString('id-ID')}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
