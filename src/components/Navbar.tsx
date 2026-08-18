import React, { useState, useEffect } from 'react';
import {
  Menu,
  Clock,
  LogOut,
  PlusCircle,
  Bell,
  CheckCircle2,
  Building2,
  ChevronDown,
  Search,
} from 'lucide-react';
import { User, Pengaturan, ActivePage } from '../types';
import { formatTanggalIndo } from '../utils/terbilang';

interface NavbarProps {
  currentUser: User;
  activePage: ActivePage;
  pengaturan: Pengaturan;
  onLogout: () => void;
  toggleSidebar: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentUser,
  activePage,
  pengaturan,
  onLogout,
  toggleSidebar,
}) => {
  const [timeStr, setTimeStr] = useState<string>('');
  const [dateStr, setDateStr] = useState<string>('');
  const [showProfileMenu, setShowProfileMenu] = useState<boolean>(false);
  const [showNotifMenu, setShowNotifMenu] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      setTimeStr(`${hours}:${minutes}:${seconds} WIB`);

      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      setDateStr(formatTanggalIndo(`${year}-${month}-${day}`));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const getPageTitle = () => {
    switch (activePage) {
      case 'dashboard':
        return 'Dashboard Laporan Keuangan';
      case 'input':
      case 'input-penerimaan':
        return 'Input Penerimaan Kas';
      case 'data':
      case 'data-penerimaan':
        return 'Data & Transaksi Penerimaan';
      case 'jenis':
      case 'jenis-penerimaan':
        return 'Master Jenis Penerimaan';
      case 'sumber':
      case 'sumber-penerimaan':
        return 'Master Sumber Penerimaan';
      case 'laporan':
      case 'laporan-penerimaan':
        return 'Laporan & Rekapitulasi Kas';
      case 'rekap':
      case 'rekap-penerimaan':
        return 'Analisis Rekap & Tren Penerimaan';
      case 'kas':
      case 'laporan-kas':
        return 'Buku Kas Umum (BKU) & Saldo';
      case 'pengaturan':
      case 'gas-integration':
        return 'Pengaturan Instansi & Apps Script';
      case 'users':
      case 'manajemen-user':
        return 'Manajemen Pengguna Sistem';
      default:
        return 'Sistem Laporan Penerimaan Keuangan';
    }
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 sticky top-0 z-30 flex items-center justify-between px-4 sm:px-8 shadow-xs">
      {/* Left: Sidebar Toggle & Page Title with Version Badge */}
      <div className="flex items-center gap-3 sm:gap-4 min-w-0">
        <button
          id="btn-toggle-sidebar"
          onClick={toggleSidebar}
          className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors lg:hidden"
          title="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <h1 className="text-base sm:text-lg font-bold text-slate-800 tracking-tight truncate">
            {getPageTitle()}
          </h1>
          <span className="hidden sm:inline-block bg-slate-100 text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-md text-slate-500 border border-slate-200">
            v1.2.4 PRO
          </span>
        </div>
      </div>

      {/* Right: Search, Date/Time & User Dropdown */}
      <div className="flex items-center gap-3 sm:gap-6">
        {/* Bento Search Input (Hidden on mobile) */}
        <div className="relative hidden xl:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Cari transaksi / kwitansi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-slate-50 border-none rounded-full pl-10 pr-4 py-1.5 text-xs w-56 ring-1 ring-slate-200 focus:ring-2 focus:ring-blue-500 focus:bg-white focus:outline-hidden transition-all text-slate-800"
          />
        </div>

        {/* Live Date & Time Indicator */}
        <div className="hidden md:flex items-center gap-2 text-xs font-medium text-slate-600">
          <span>{dateStr}</span>
          <span className="text-slate-300">|</span>
          <span className="font-bold text-blue-600 font-mono">{timeStr}</span>
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            id="btn-notifications"
            onClick={() => {
              setShowNotifMenu(!showNotifMenu);
              setShowProfileMenu(false);
            }}
            className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors relative"
            title="Notifikasi"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-600 rounded-full ring-2 ring-white" />
          </button>

          {showNotifMenu && (
            <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 text-xs">
              <div className="px-4 py-2 border-b border-slate-100 font-bold text-slate-800 flex items-center justify-between">
                <span>Notifikasi Sistem</span>
                <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-bold">
                  Online
                </span>
              </div>
              <div className="p-3 space-y-2">
                <div className="flex items-start gap-2.5 text-slate-600">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-slate-800">Database Tersinkron</p>
                    <p className="text-[11px] text-slate-500">
                      Sistem siap mencatat dan mencetak kwitansi resmi.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* User Profile Pill Dropdown */}
        <div className="relative">
          <button
            id="btn-user-profile"
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifMenu(false);
            }}
            className="flex items-center gap-2.5 p-1.5 sm:px-3 sm:py-1.5 rounded-xl hover:bg-slate-100 border border-transparent hover:border-slate-200 transition-all text-left"
          >
            <div className="w-7 h-7 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shadow-xs">
              {currentUser.nama.charAt(0).toUpperCase()}
            </div>
            <div className="hidden lg:block text-left">
              <p className="text-xs font-bold text-slate-800 leading-tight">
                {currentUser.nama}
              </p>
              <p className="text-[10px] text-slate-400 font-medium leading-none">
                {currentUser.role === 'admin'
                  ? 'Super Admin'
                  : currentUser.role === 'petugas'
                  ? 'Petugas Kasir'
                  : 'Pengguna Umum'}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-200 py-1.5 z-50 text-xs">
              <div className="px-4 py-3 border-b border-slate-100">
                <p className="font-bold text-slate-900">{currentUser.nama}</p>
                <p className="text-[11px] text-slate-500 font-mono">@{currentUser.username}</p>
                <span className="inline-block mt-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700">
                  {currentUser.role === 'admin'
                    ? 'ADMINISTRATOR'
                    : currentUser.role === 'petugas'
                    ? 'PETUGAS KASIR'
                    : 'PENGGUNA UMUM (VIEWER)'}
                </span>
              </div>

              <div className="p-1">
                <button
                  id="navbar-btn-logout"
                  onClick={() => {
                    setShowProfileMenu(false);
                    onLogout();
                  }}
                  className="w-full text-left px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-xl flex items-center gap-2 font-semibold transition-colors"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Keluar dari Akun
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
