import React, { useState, useEffect } from 'react';
import {
  Save,
  RotateCcw,
  Sparkles,
  CreditCard,
  Banknote,
  QrCode,
  Layers,
  FileCheck2,
  Printer,
  Calendar,
  User as UserIcon,
  CheckCircle2,
  AlertCircle,
  Building,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  Penerimaan,
  JenisPenerimaan,
  SumberPenerimaan,
  MetodePembayaran,
  User,
  Pengaturan,
} from '../types';
import {
  formatRupiah,
  terbilang,
  getTodayDateString,
  generateNoTransaksi,
  generateNoKwitansi,
} from '../utils/terbilang';

interface InputPenerimaanViewProps {
  jenisList: JenisPenerimaan[];
  sumberList: SumberPenerimaan[];
  penerimaanList?: Penerimaan[];
  existingTransactions?: Penerimaan[];
  currentUser?: User;
  pengaturan: Pengaturan;
  editingItem?: Penerimaan | null;
  existingItem?: Penerimaan | null;
  onSave?: (data: Penerimaan) => void;
  onSaveSuccess?: (data: Penerimaan) => void;
  onCancelEdit: () => void;
  onPrintReceipt?: (item: Penerimaan) => void;
  onPrintNow?: (item: Penerimaan) => void;
}

export const InputPenerimaanView: React.FC<InputPenerimaanViewProps> = ({
  jenisList,
  sumberList,
  penerimaanList,
  existingTransactions,
  currentUser,
  pengaturan,
  editingItem,
  existingItem,
  onSave,
  onSaveSuccess,
  onCancelEdit,
  onPrintReceipt,
  onPrintNow,
}) => {
  const currentEditing = existingItem !== undefined ? existingItem : editingItem || null;
  const currentList = existingTransactions || penerimaanList || [];
  const handleSave = onSaveSuccess || onSave || (() => {});
  const handlePrint = onPrintNow || onPrintReceipt || (() => {});

  const [tanggal, setTanggal] = useState<string>(getTodayDateString());
  const [nomorTransaksi, setNomorTransaksi] = useState<string>('');
  const [nomorKwitansi, setNomorKwitansi] = useState<string>('');
  const [namaPembayar, setNamaPembayar] = useState<string>('');
  const [idSumber, setIdSumber] = useState<string>('');
  const [idJenis, setIdJenis] = useState<string>('');
  const [uraian, setUraian] = useState<string>('');
  const [metodePembayaran, setMetodePembayaran] = useState<MetodePembayaran>('Tunai');
  const [nominalRaw, setNominalRaw] = useState<string>('');
  const [keterangan, setKeterangan] = useState<string>('');
  const [petugas, setPetugas] = useState<string>('');

  // Form error & success states
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [savedSuccessItem, setSavedSuccessItem] = useState<Penerimaan | null>(null);

  // Initialize or Reset fields
  useEffect(() => {
    if (currentEditing) {
      setTanggal(currentEditing.tanggal);
      setNomorTransaksi(currentEditing.nomorTransaksi);
      setNomorKwitansi(currentEditing.nomorKwitansi);
      setNamaPembayar(currentEditing.namaPembayar);
      setIdSumber(currentEditing.idSumber);
      setIdJenis(currentEditing.idJenis);
      setUraian(currentEditing.uraian);
      setMetodePembayaran(currentEditing.metodePembayaran);
      setNominalRaw(String(currentEditing.nominal));
      setKeterangan(currentEditing.keterangan || '');
      setPetugas(currentEditing.petugas || currentUser?.nama || 'Petugas');
    } else {
      resetForm();
    }
  }, [currentEditing]);

  // Set default dropdown items
  useEffect(() => {
    if (!currentEditing) {
      if (sumberList.length > 0 && !idSumber) {
        setIdSumber(sumberList[0].id);
      }
      if (jenisList.length > 0 && !idJenis) {
        setIdJenis(jenisList[0].id);
      }
      if (!petugas && currentUser) {
        setPetugas(currentUser.nama);
      }
    }
  }, [sumberList, jenisList, currentUser]);

  const resetForm = () => {
    const today = getTodayDateString();
    setTanggal(today);
    setNomorTransaksi(generateNoTransaksi(currentList.length + 1));
    setNomorKwitansi(generateNoKwitansi(currentList.length + 1));
    setNamaPembayar('');
    setIdSumber(sumberList.length > 0 ? sumberList[0].id : '');
    setIdJenis(jenisList.length > 0 ? jenisList[0].id : '');
    setUraian('');
    setMetodePembayaran('Tunai');
    setNominalRaw('');
    setKeterangan('');
    setPetugas(currentUser?.nama || 'Petugas');
    setErrorMessage('');
    setSavedSuccessItem(null);
  };

  const handleNominalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Only numbers
    const val = e.target.value.replace(/\D/g, '');
    setNominalRaw(val);
  };

  const numericNominal = parseInt(nominalRaw || '0', 10);
  const currentTerbilangText = numericNominal > 0 ? terbilang(numericNominal) : 'Nol Rupiah';

  const selectedSumberObj = sumberList.find((s) => s.id === idSumber);
  const selectedJenisObj = jenisList.find((j) => j.id === idJenis);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!namaPembayar.trim()) {
      setErrorMessage('Silakan isi Nama Pembayar / Penyetor.');
      return;
    }
    if (!uraian.trim()) {
      setErrorMessage('Silakan isi Uraian Pembayaran.');
      return;
    }
    if (numericNominal <= 0) {
      setErrorMessage('Nominal penerimaan harus lebih besar dari 0 Rupiah.');
      return;
    }

    const payload: Penerimaan = {
      id: currentEditing ? currentEditing.id : `TRX-${Date.now().toString().slice(-6)}`,
      nomorTransaksi: nomorTransaksi || generateNoTransaksi(currentList.length + 1),
      nomorKwitansi: nomorKwitansi || generateNoKwitansi(currentList.length + 1),
      tanggal,
      namaPembayar: namaPembayar.trim(),
      idSumber,
      namaSumber: selectedSumberObj ? selectedSumberObj.namaSumber : 'Umum',
      idJenis,
      namaJenis: selectedJenisObj ? selectedJenisObj.namaJenis : 'Lainnya',
      uraian: uraian.trim(),
      metodePembayaran,
      nominal: numericNominal,
      keterangan: keterangan.trim(),
      petugas: petugas || currentUser?.nama || 'Petugas',
      createdAt: currentEditing ? currentEditing.createdAt : new Date().toISOString().slice(0, 19).replace('T', ' '),
      updatedAt: currentEditing ? new Date().toISOString().slice(0, 19).replace('T', ' ') : undefined,
    };

    handleSave(payload);
    setSavedSuccessItem(payload);

    // Trigger confetti on successful transaction creation
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.8 },
      });
    } catch {}

    if (!currentEditing) {
      // Keep receipt ready for printing, but prepare form for next entry
      setTimeout(() => {
        setNomorTransaksi(generateNoTransaksi(currentList.length + 2));
        setNomorKwitansi(generateNoKwitansi(currentList.length + 2));
        setNamaPembayar('');
        setUraian('');
        setNominalRaw('');
        setKeterangan('');
      }, 500);
    }
  };

  const paymentMethods: { id: MetodePembayaran; label: string; icon: any }[] = [
    { id: 'Tunai', label: 'Tunai Kas', icon: Banknote },
    { id: 'Transfer', label: 'Bank Transfer', icon: CreditCard },
    { id: 'QRIS', label: 'QRIS Digital', icon: QrCode },
    { id: 'Lainnya', label: 'Metode Lain', icon: Layers },
  ];

  return (
    <div className="space-y-6">
      {/* Top Bento Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-600" />
            <h1 className="text-base sm:text-lg font-bold text-slate-800 tracking-tight">
              {currentEditing ? 'Edit Transaksi Penerimaan' : 'Input Penerimaan Kas Baru'}
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {currentEditing
              ? `Mengubah data transaksi #${currentEditing.nomorTransaksi}`
              : 'Pencatatan kas masuk dengan auto-terbilang dan siap cetak kwitansi resmi'}
          </p>
        </div>

        {currentEditing && (
          <button
            onClick={onCancelEdit}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Batal Edit
          </button>
        )}
      </div>

      {/* Success Banner Alert with Quick Print */}
      {savedSuccessItem && (
        <div className="p-5 rounded-2xl bg-blue-50 border border-blue-200 text-blue-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fadeIn">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold shrink-0 shadow-md shadow-blue-500/20">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-900">
                Penerimaan Berhasil Disimpan!
              </h4>
              <p className="text-xs text-slate-600 mt-0.5 font-mono">
                No. Kwitansi: <b>{savedSuccessItem.nomorKwitansi}</b> • Nominal:{' '}
                <b>{formatRupiah(savedSuccessItem.nominal)}</b>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={() => handlePrint(savedSuccessItem)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/25 transition-all active:scale-95 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Kwitansi Langsung</span>
            </button>
          </div>
        </div>
      )}

      {/* Bento Grid: Left Form (7 cols), Right Live Preview (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form Card */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
          <form onSubmit={handleSubmit} className="space-y-5">
            {errorMessage && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Section 1: Tanggal & Nomor */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  Tanggal Kas *
                </label>
                <input
                  type="date"
                  required
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  No. Transaksi
                </label>
                <input
                  type="text"
                  value={nomorTransaksi}
                  onChange={(e) => setNomorTransaksi(e.target.value)}
                  placeholder="TRX-..."
                  className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl border border-slate-300 text-blue-600 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  No. Kwitansi
                </label>
                <input
                  type="text"
                  value={nomorKwitansi}
                  onChange={(e) => setNomorKwitansi(e.target.value)}
                  placeholder="KWT/..."
                  className="w-full px-3 py-2 text-xs font-mono font-bold rounded-xl border border-slate-300 text-slate-700 bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:bg-white"
                />
              </div>
            </div>

            {/* Section 2: Pembayar & Sumber */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  Nama Pembayar / Penyetor *
                </label>
                <input
                  type="text"
                  required
                  value={namaPembayar}
                  onChange={(e) => setNamaPembayar(e.target.value)}
                  placeholder="Contoh: PT Berkah Jaya / Bpk. Ahmad"
                  className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-300 text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  Sumber Penerimaan *
                </label>
                <select
                  value={idSumber}
                  onChange={(e) => setIdSumber(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                >
                  {sumberList.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.kode} - {s.namaSumber}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Section 3: Jenis & Uraian */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  Jenis Penerimaan *
                </label>
                <select
                  value={idJenis}
                  onChange={(e) => setIdJenis(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs font-semibold rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                >
                  {jenisList.map((j) => (
                    <option key={j.id} value={j.id}>
                      {j.kode} - {j.namaJenis}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  Uraian / Untuk Pembayaran *
                </label>
                <input
                  type="text"
                  required
                  value={uraian}
                  onChange={(e) => setUraian(e.target.value)}
                  placeholder="Contoh: Pembayaran retribusi sewa aula semester ganjil"
                  className="w-full px-3.5 py-2.5 text-xs font-medium rounded-xl border border-slate-300 text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Section 4: Metode Pembayaran Bento Pills */}
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                Metode Pembayaran *
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {paymentMethods.map((pm) => {
                  const Icon = pm.icon;
                  const isSelected = metodePembayaran === pm.id;
                  return (
                    <button
                      type="button"
                      key={pm.id}
                      onClick={() => setMetodePembayaran(pm.id)}
                      className={`p-3 rounded-xl border text-left flex items-center gap-2.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-blue-600 bg-blue-50/80 text-blue-900 ring-2 ring-blue-500/20 font-bold'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <div
                        className={`p-2 rounded-lg ${
                          isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold leading-tight">{pm.id}</p>
                        <p className="text-[10px] text-slate-400 font-medium">
                          {pm.label.split(' ')[1] || 'Kas'}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Section 5: Nominal & Live Terbilang Box */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-1.5">
                  Jumlah Nominal (Rupiah) *
                </label>
                <div className="relative rounded-xl shadow-2xs">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 font-bold text-base font-mono">
                    Rp
                  </div>
                  <input
                    type="text"
                    required
                    value={nominalRaw ? parseInt(nominalRaw, 10).toLocaleString('id-ID') : ''}
                    onChange={handleNominalChange}
                    placeholder="0"
                    className="w-full pl-12 pr-4 py-3 text-xl font-mono font-bold rounded-xl border border-slate-300 bg-white text-slate-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Terbilang Box */}
              <div className="p-3.5 rounded-xl bg-white border border-blue-200 text-xs">
                <div className="flex items-center gap-1.5 text-blue-700 font-bold text-[10px] uppercase tracking-wider mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Terbilang Otomatis (Bahasa Indonesia):</span>
                </div>
                <p className="font-serif italic text-slate-800 text-xs leading-relaxed">
                  &ldquo;{currentTerbilangText}&rdquo;
                </p>
              </div>
            </div>

            {/* Section 6: Keterangan & Petugas */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  Keterangan / Catatan Tambahan
                </label>
                <input
                  type="text"
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  placeholder="Opsional (misal: Bukti transfer terlampir)"
                  className="w-full px-3.5 py-2 text-xs rounded-xl border border-slate-300 text-slate-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  Petugas Penerima Kas
                </label>
                <input
                  type="text"
                  value={petugas}
                  onChange={(e) => setPetugas(e.target.value)}
                  className="w-full px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-300 text-slate-700 bg-slate-50"
                />
              </div>
            </div>

            {/* Submit & Reset Buttons */}
            <div className="flex items-center gap-3 pt-3 border-t border-slate-100">
              <button
                type="submit"
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow-md shadow-blue-600/25 transition-all active:scale-98 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{currentEditing ? 'Simpan Perubahan' : 'Simpan Transaksi Kas'}</span>
              </button>

              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>

        {/* Right Live Preview Card (Bento Kwitansi Preview) */}
        <div className="lg:col-span-5 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-blue-600" />
                <h3 className="font-bold text-slate-800 text-sm">
                  Pratinjau Bukti Kwitansi
                </h3>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-blue-50 text-blue-700">
                Live Preview
              </span>
            </div>

            {/* Kwitansi Body Preview */}
            <div className="mt-4 p-5 rounded-xl border border-slate-200 bg-slate-50/60 font-sans text-xs space-y-4">
              <div className="text-center pb-3 border-b border-slate-200">
                <p className="font-bold text-slate-800 uppercase text-xs">
                  {pengaturan.namaInstansi || 'SISTEM PENERIMAAN KEUANGAN'}
                </p>
                <p className="text-[10px] text-slate-500">
                  {pengaturan.alamat || 'Jl. Perkantoran Pemerintah'}
                </p>
                <p className="font-mono font-bold text-blue-600 text-xs mt-2">
                  TANDA BUKTI PENERIMAAN / KWITANSI
                </p>
                <p className="font-mono text-[10px] text-slate-500">
                  No: {nomorKwitansi || 'KWT/2026/0001'}
                </p>
              </div>

              <div className="space-y-2 text-slate-700">
                <div className="flex justify-between">
                  <span className="text-slate-400">Telah Terima Dari:</span>
                  <span className="font-bold text-slate-900 text-right">
                    {namaPembayar || '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Untuk Pembayaran:</span>
                  <span className="font-medium text-slate-800 text-right max-w-[200px] truncate">
                    {uraian || '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Pos Penerimaan:</span>
                  <span className="font-semibold text-slate-800">
                    {selectedJenisObj?.namaJenis || '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Metode Bayar:</span>
                  <span className="font-semibold text-slate-800">
                    {metodePembayaran}
                  </span>
                </div>
              </div>

              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <p className="text-[10px] text-slate-400 uppercase font-bold">
                  Jumlah Nominal:
                </p>
                <p className="text-lg font-black font-mono text-slate-900 mt-0.5">
                  {formatRupiah(numericNominal)}
                </p>
                <p className="text-[10px] italic text-slate-600 mt-1 font-serif">
                  Terbilang: {currentTerbilangText}
                </p>
              </div>

              <div className="flex justify-between items-end pt-3 text-[10px] text-slate-500 border-t border-slate-200">
                <div>
                  <p>Tanggal: {tanggal}</p>
                  <p>Petugas: {petugas || 'Kasir'}</p>
                </div>
                <div className="text-right">
                  <p>{pengaturan.kota || 'Jakarta'}, {tanggal}</p>
                  <p className="font-bold text-slate-800 mt-6">{pengaturan.namaBendahara || 'Bendahara Penerima'}</p>
                </div>
              </div>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 text-center mt-4">
            Kwitansi otomatis dicetak format standar resmi setelah transaksi disimpan.
          </p>
        </div>
      </div>
    </div>
  );
};
