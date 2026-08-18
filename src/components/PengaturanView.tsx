import React, { useState } from 'react';
import {
  Settings,
  Building2,
  Image as ImageIcon,
  Save,
  RotateCcw,
  CheckCircle2,
  FileCode,
  Copy,
  Check,
  ExternalLink,
  ShieldCheck,
  Printer,
  Sparkles,
} from 'lucide-react';
import { Pengaturan, UserRole } from '../types';
import {
  GAS_CODE_GS,
  GAS_INDEX_HTML,
  GAS_CSS_HTML,
  GAS_JAVASCRIPT_HTML,
  GAS_DEPLOYMENT_GUIDE_MD,
} from '../utils/gasGenerator';

interface PengaturanViewProps {
  pengaturan: Pengaturan;
  userRole: UserRole;
  onSave: (updated: Pengaturan) => void;
  onReset: () => void;
}

export const PengaturanView: React.FC<PengaturanViewProps> = ({
  pengaturan,
  userRole,
  onSave,
  onReset,
}) => {
  const [formData, setFormData] = useState<Pengaturan>({ ...pengaturan });
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'profil' | 'penomoran' | 'gas_deploy'>('profil');
  const [gasActiveFile, setGasActiveFile] = useState<'guide' | 'code' | 'index' | 'css' | 'js'>('guide');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleChange = (field: keyof Pengaturan, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    setSaveSuccess(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleCopyCode = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-emerald-100 text-emerald-800 rounded-lg">
              <Settings className="w-5 h-5" />
            </span>
            <h1 className="text-lg font-bold text-slate-900">
              Pengaturan Sistem & Profil Instansi
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Konfigurasi identitas organisasi, kop resmi kwitansi, penomoran otomatis, dan panduan Google Apps Script
          </p>
        </div>

        {userRole === 'admin' && (
          <button
            onClick={handleSubmit}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all active:scale-95 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Simpan Perubahan
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1 bg-slate-100 p-1.5 rounded-2xl text-xs font-semibold text-slate-600">
        <button
          onClick={() => setActiveTab('profil')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
            activeTab === 'profil' ? 'bg-white text-emerald-800 shadow-xs font-bold' : 'hover:text-slate-900'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          Profil Instansi & Penandatangan
        </button>

        <button
          onClick={() => setActiveTab('penomoran')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
            activeTab === 'penomoran' ? 'bg-white text-emerald-800 shadow-xs font-bold' : 'hover:text-slate-900'
          }`}
        >
          <Printer className="w-3.5 h-3.5" />
          Format Penomoran & Kop
        </button>

        <button
          onClick={() => setActiveTab('gas_deploy')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
            activeTab === 'gas_deploy' ? 'bg-white text-emerald-800 shadow-xs font-bold' : 'hover:text-slate-900'
          }`}
        >
          <FileCode className="w-3.5 h-3.5 text-emerald-600" />
          Google Apps Script Backend & Deploy Guide
        </button>
      </div>

      {saveSuccess && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2 font-medium animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          Pengaturan instansi dan format penomoran berhasil disimpan ke database!
        </div>
      )}

      {/* Tab 1: Profil & Penandatangan */}
      {activeTab === 'profil' && (
        <form onSubmit={handleSubmit} className="space-y-6 text-xs">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Profil Instansi Card */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">
                Identitas Resmi Instansi / Perusahaan
              </h3>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Nama Instansi / Lembaga *
                </label>
                <input
                  type="text"
                  required
                  value={formData.namaInstansi}
                  onChange={(e) => handleChange('namaInstansi', e.target.value)}
                  placeholder="Contoh: BADAN PENGELOLA KEUANGAN & ASET DAERAH"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Alamat Kantor Lengkap *
                </label>
                <textarea
                  rows={2}
                  required
                  value={formData.alamat}
                  onChange={(e) => handleChange('alamat', e.target.value)}
                  placeholder="Contoh: Jl. Merdeka Timur No. 45, Gedung Keuangan Lt. 3"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Nomor Telepon
                  </label>
                  <input
                    type="text"
                    value={formData.telepon}
                    onChange={(e) => handleChange('telepon', e.target.value)}
                    placeholder="(021) 384-5678"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Email Resmi
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="keuangan@instansi.go.id"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Website / Portal
                  </label>
                  <input
                    type="text"
                    value={formData.website}
                    onChange={(e) => handleChange('website', e.target.value)}
                    placeholder="www.keuangan.instansi.go.id"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Kota Penerbitan Laporan *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.kota}
                    onChange={(e) => handleChange('kota', e.target.value)}
                    placeholder="Jakarta Pusat"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Logo Instansi (URL Gambar)
                </label>
                <input
                  type="text"
                  value={formData.logo}
                  onChange={(e) => handleChange('logo', e.target.value)}
                  placeholder="https://... (Biarkan kosong untuk logo default)"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>
            </div>

            {/* Pejabat Penandatangan Card */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
              <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">
                Pejabat Penandatangan Kwitansi & Laporan
              </h3>

              <div className="p-3 bg-slate-50 rounded-xl space-y-3 border border-slate-100">
                <span className="text-[11px] font-bold text-emerald-800 uppercase block">
                  1. Pimpinan Instansi / Pengguna Anggaran
                </span>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Nama Lengkap & Gelar Pimpinan
                  </label>
                  <input
                    type="text"
                    value={formData.namaPimpinan}
                    onChange={(e) => handleChange('namaPimpinan', e.target.value)}
                    placeholder="Drs. H. Bambang Suryono, M.Si."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      NIP Pimpinan
                    </label>
                    <input
                      type="text"
                      value={formData.nipPimpinan}
                      onChange={(e) => handleChange('nipPimpinan', e.target.value)}
                      placeholder="19750812 199903 1 002"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block font-medium text-slate-700 mb-1">
                      Jabatan Resmi
                    </label>
                    <input
                      type="text"
                      value={formData.jabatan}
                      onChange={(e) => handleChange('jabatan', e.target.value)}
                      placeholder="Kepala Badan Pengelola Keuangan"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                    />
                  </div>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl space-y-3 border border-slate-100">
                <span className="text-[11px] font-bold text-emerald-800 uppercase block">
                  2. Bendahara Penerima Kas
                </span>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    Nama Lengkap Bendahara Penerima
                  </label>
                  <input
                    type="text"
                    value={formData.namaBendahara}
                    onChange={(e) => handleChange('namaBendahara', e.target.value)}
                    placeholder="Siti Rahmawati, S.E., Ak."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white"
                  />
                </div>

                <div>
                  <label className="block font-medium text-slate-700 mb-1">
                    NIP Bendahara
                  </label>
                  <input
                    type="text"
                    value={formData.nipBendahara}
                    onChange={(e) => handleChange('nipBendahara', e.target.value)}
                    placeholder="19820415 200604 2 008"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white font-mono"
                  />
                </div>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Tab 2: Format Penomoran & Kop */}
      {activeTab === 'penomoran' && (
        <div className="space-y-6 text-xs">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm border-b border-slate-100 pb-2">
              Pengaturan Pola Kode & Penomoran Otomatis
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Prefix Nomor Transaksi
                </label>
                <input
                  type="text"
                  value={formData.prefixTransaksi}
                  onChange={(e) => handleChange('prefixTransaksi', e.target.value.toUpperCase())}
                  placeholder="TRX"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono uppercase"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Contoh hasil generate: <strong>{formData.prefixTransaksi}-20260218-001</strong>
                </p>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Prefix Nomor Kwitansi
                </label>
                <input
                  type="text"
                  value={formData.prefixKwitansi}
                  onChange={(e) => handleChange('prefixKwitansi', e.target.value.toUpperCase())}
                  placeholder="KW"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-mono uppercase"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Contoh hasil generate: <strong>{formData.prefixKwitansi}-2026-0001</strong>
                </p>
              </div>
            </div>
          </div>

          {/* Live Preview Kop Kwitansi */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <h3 className="font-bold text-slate-900 text-sm">
              Pratinjau Tampilan KOP Surat Kwitansi & Laporan Resmi
            </h3>
            <div className="p-5 border-2 border-slate-800 rounded-xl bg-white space-y-2">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-lg bg-emerald-800 text-white flex items-center justify-center font-bold text-lg shrink-0">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-black text-slate-900 text-sm uppercase">
                    {formData.namaInstansi || 'NAMA INSTANSI RESMI'}
                  </h4>
                  <p className="text-[11px] text-slate-600">{formData.alamat}</p>
                  <p className="text-[10px] text-slate-500 font-mono">
                    Telp: {formData.telepon} • Email: {formData.email} • {formData.website}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Google Apps Script Backend & Deploy Guide */}
      {activeTab === 'gas_deploy' && (
        <div className="space-y-4 text-xs">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-emerald-600" />
                  Source Code Google Apps Script & Setup Spreadsheet
                </h3>
                <p className="text-xs text-slate-500">
                  Salin file berikut ke Google Apps Script Editor untuk menghubungkan ke Google Sheets sebagai database online.
                </p>
              </div>
            </div>

            {/* File Switcher */}
            <div className="flex items-center gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
              <button
                onClick={() => setGasActiveFile('guide')}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                  gasActiveFile === 'guide' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                📋 Panduan Setup (Langkah demi Langkah)
              </button>

              <button
                onClick={() => setGasActiveFile('code')}
                className={`px-3 py-1.5 rounded-lg font-mono font-bold transition-all ${
                  gasActiveFile === 'code' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Code.gs (Backend Server)
              </button>

              <button
                onClick={() => setGasActiveFile('index')}
                className={`px-3 py-1.5 rounded-lg font-mono font-bold transition-all ${
                  gasActiveFile === 'index' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Index.html
              </button>

              <button
                onClick={() => setGasActiveFile('css')}
                className={`px-3 py-1.5 rounded-lg font-mono font-bold transition-all ${
                  gasActiveFile === 'css' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                CSS.html
              </button>

              <button
                onClick={() => setGasActiveFile('js')}
                className={`px-3 py-1.5 rounded-lg font-mono font-bold transition-all ${
                  gasActiveFile === 'js' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                JavaScript.html
              </button>
            </div>

            {/* File Viewer Box */}
            <div className="relative">
              <div className="absolute right-3 top-3 z-10">
                <button
                  onClick={() => {
                    let content = '';
                    if (gasActiveFile === 'guide') content = GAS_DEPLOYMENT_GUIDE_MD;
                    if (gasActiveFile === 'code') content = GAS_CODE_GS;
                    if (gasActiveFile === 'index') content = GAS_INDEX_HTML;
                    if (gasActiveFile === 'css') content = GAS_CSS_HTML;
                    if (gasActiveFile === 'js') content = GAS_JAVASCRIPT_HTML;
                    handleCopyCode(content, gasActiveFile);
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold shadow-md transition-all active:scale-95 cursor-pointer"
                >
                  {copiedKey === gasActiveFile ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-300">Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin Isi File</span>
                    </>
                  )}
                </button>
              </div>

              <div className="p-4 bg-slate-900 text-slate-100 rounded-xl font-mono text-[11px] overflow-x-auto max-h-[480px] overflow-y-auto leading-relaxed border border-slate-800">
                <pre className="whitespace-pre">
                  {gasActiveFile === 'guide' && GAS_DEPLOYMENT_GUIDE_MD}
                  {gasActiveFile === 'code' && GAS_CODE_GS}
                  {gasActiveFile === 'index' && GAS_INDEX_HTML}
                  {gasActiveFile === 'css' && GAS_CSS_HTML}
                  {gasActiveFile === 'js' && GAS_JAVASCRIPT_HTML}
                </pre>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
