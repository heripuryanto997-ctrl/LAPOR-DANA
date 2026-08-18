import React from 'react';
import {
  LayoutDashboard,
  PlusCircle,
  ReceiptText,
  Tags,
  Users,
  FileSpreadsheet,
  BarChart3,
  Wallet,
  Settings,
  UserCog,
  LogOut,
  X,
  ShieldCheck,
} from 'lucide-react';
import { ActivePage, UserRole, Pengaturan } from '../types';

interface SidebarProps {
  activePage: ActivePage;
  setActivePage: (page: ActivePage) => void;
  userRole: UserRole;
  pengaturan: Pengaturan;
  isSidebarOpen: boolean;
  setIsSidebarOpen: (isOpen: boolean) => void;
  onLogout: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activePage,
  setActivePage,
  userRole,
  pengaturan,
  isSidebarOpen,
  setIsSidebarOpen,
  onLogout,
}) => {
  const navItems = userRole === 'umum'
    ? [
        {
          group: 'MENU UTAMA',
          items: [
            {
              id: 'dashboard' as ActivePage,
              label: 'Dashboard',
              icon: LayoutDashboard,
              iconSymbol: '⬚',
            },
          ],
        },
      ]
    : [
        {
          group: 'MENU UTAMA',
          items: [
            {
              id: 'dashboard' as ActivePage,
              label: 'Dashboard',
              icon: LayoutDashboard,
              iconSymbol: '⬚',
            },
            {
              id: 'input' as ActivePage,
              label: 'Input Penerimaan',
              icon: PlusCircle,
              iconSymbol: '📥',
              highlight: true,
            },
            {
              id: 'data' as ActivePage,
              label: 'Data Penerimaan',
              icon: ReceiptText,
              iconSymbol: '📋',
            },
          ],
        },
        {
          group: 'MASTER DATA',
          items: [
            {
              id: 'jenis' as ActivePage,
              label: 'Jenis Penerimaan',
              icon: Tags,
              iconSymbol: '📁',
            },
            {
              id: 'sumber' as ActivePage,
              label: 'Sumber Penerimaan',
              icon: Users,
              iconSymbol: '👥',
            },
          ],
        },
        {
          group: 'LAPORAN & KAS',
          items: [
            {
              id: 'laporan' as ActivePage,
              label: 'Laporan Penerimaan',
              icon: FileSpreadsheet,
              iconSymbol: '📊',
            },
            {
              id: 'rekap' as ActivePage,
              label: 'Rekap Bulanan & Tren',
              icon: BarChart3,
              iconSymbol: '📈',
            },
            {
              id: 'kas' as ActivePage,
              label: 'Buku Kas Umum (BKU)',
              icon: Wallet,
              iconSymbol: '💳',
            },
          ],
        },
        {
          group: 'PENGATURAN',
          items: [
            {
              id: 'pengaturan' as ActivePage,
              label: 'Pengaturan & GAS',
              icon: Settings,
              iconSymbol: '⚙️',
            },
            ...(userRole === 'admin'
              ? [
                  {
                    id: 'users' as ActivePage,
                    label: 'Manajemen User',
                    icon: UserCog,
                    iconSymbol: '🛡️',
                  },
                ]
              : []),
          ],
        },
      ];

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isSidebarOpen && (
        <div
          id="sidebar-backdrop"
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-slate-950/70 z-40 lg:hidden backdrop-blur-xs transition-opacity"
        />
      )}

      {/* Sidebar Aside - Bento Grid Dark Theme */}
      <aside
        id="app-sidebar"
        className={`fixed top-0 left-0 bottom-0 z-50 w-64 bg-[#0f172a] text-slate-300 flex flex-col transition-transform duration-300 ease-in-out border-r border-slate-800 lg:static lg:translate-x-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Sidebar Header Brand (LAPOR DANA) */}
        <div className="p-5 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center font-black text-white text-base shadow-md shadow-blue-500/20">
              {pengaturan.namaInstansi ? pengaturan.namaInstansi.charAt(0).toUpperCase() : 'L'}
            </div>
            <div className="min-w-0">
              <span className="font-bold text-white tracking-tight text-base block truncate">
                LAPOR DANA
              </span>
              <p className="text-[10px] text-slate-400 font-mono leading-none truncate">
                {pengaturan.namaInstansi || 'Sistem Keuangan'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsSidebarOpen(false)}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 lg:hidden"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Status Role Badge */}
        <div className="px-4 pt-3 pb-1">
          <div className="px-3 py-2 rounded-xl bg-slate-800/60 border border-slate-700/50 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              <span className="text-[11px] font-semibold text-slate-200 uppercase tracking-wider">
                {userRole === 'admin'
                  ? 'Super Admin'
                  : userRole === 'petugas'
                  ? 'Petugas Kasir'
                  : 'Pengguna Umum'}
              </span>
            </div>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 overflow-y-auto p-4 space-y-4 text-xs select-none">
          {navItems.map((group, gIdx) => (
            <div key={gIdx} className="space-y-1">
              <h3 className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-2">
                {group.group}
              </h3>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    activePage === item.id ||
                    (item.id === 'input' && activePage === 'input-penerimaan') ||
                    (item.id === 'data' && activePage === 'data-penerimaan') ||
                    (item.id === 'jenis' && activePage === 'jenis-penerimaan') ||
                    (item.id === 'sumber' && activePage === 'sumber-penerimaan') ||
                    (item.id === 'laporan' && activePage === 'laporan-penerimaan') ||
                    (item.id === 'rekap' && activePage === 'rekap-penerimaan') ||
                    (item.id === 'kas' && activePage === 'laporan-kas') ||
                    (item.id === 'users' && activePage === 'manajemen-user');

                  return (
                    <button
                      key={item.id}
                      id={`sidebar-nav-${item.id}`}
                      onClick={() => {
                        setActivePage(item.id);
                        if (window.innerWidth < 1024) setIsSidebarOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all text-left ${
                        isActive
                          ? 'bg-blue-600/15 text-blue-400 border border-blue-600/30 font-semibold shadow-xs'
                          : 'text-slate-300 hover:bg-slate-800/80 hover:text-white border border-transparent'
                      }`}
                    >
                      <Icon
                        className={`w-4 h-4 shrink-0 transition-colors ${
                          isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-slate-200'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                      {item.highlight && !isActive && (
                        <span className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-500" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Footer User Profile & Logout */}
        <div className="p-4 border-t border-slate-800 bg-[#0c1322]">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-slate-700 border border-slate-600 flex items-center justify-center text-xs font-bold text-white shrink-0">
                {userRole === 'admin' ? 'AD' : userRole === 'petugas' ? 'PT' : 'UM'}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-white truncate">
                  {userRole === 'admin' ? 'Admin Pengelola' : userRole === 'petugas' ? 'Petugas Loket' : 'Pengguna Umum'}
                </p>
                <p className="text-[10px] text-slate-400 truncate">
                  {userRole === 'admin' ? 'Super Admin' : userRole === 'petugas' ? 'Operator' : 'Viewer (Hanya Lihat)'}
                </p>
              </div>
            </div>

            <button
              id="sidebar-btn-logout"
              onClick={onLogout}
              title="Keluar Akun"
              className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 transition-colors shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};
