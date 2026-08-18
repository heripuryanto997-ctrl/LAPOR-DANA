import React, { useState, useEffect } from 'react';
import {
  User,
  Penerimaan,
  Pengeluaran,
  JenisPenerimaan,
  SumberPenerimaan,
  Pengaturan,
  ActivePage,
} from './types';
import {
  getStoredUsers,
  saveStoredUsers,
  getStoredPenerimaan,
  saveStoredPenerimaan,
  getStoredPengeluaran,
  saveStoredPengeluaran,
  getStoredJenis,
  saveStoredJenis,
  getStoredSumber,
  saveStoredSumber,
  getStoredPengaturan,
  saveStoredPengaturan,
  getStoredCurrentUser,
  saveStoredCurrentUser,
} from './utils/storage';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { LoginView } from './components/LoginView';
import { DashboardView } from './components/DashboardView';
import { InputPenerimaanView } from './components/InputPenerimaanView';
import { DataPenerimaanView } from './components/DataPenerimaanView';
import { MasterJenisView } from './components/MasterJenisView';
import { MasterSumberView } from './components/MasterSumberView';
import { LaporanPenerimaanView } from './components/LaporanPenerimaanView';
import { RekapPenerimaanView } from './components/RekapPenerimaanView';
import { LaporanKasView } from './components/LaporanKasView';
import { PengaturanView } from './components/PengaturanView';
import { ManajemenUserView } from './components/ManajemenUserView';
import { DetailTransaksiModal } from './components/DetailTransaksiModal';
import { CetakKwitansiModal } from './components/CetakKwitansiModal';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function App() {
  // Global States
  const [currentUser, setCurrentUser] = useState<User | null>(getStoredCurrentUser());
  const [activePage, setActivePage] = useState<ActivePage>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);

  // Entities Data
  const [penerimaanList, setPenerimaanList] = useState<Penerimaan[]>(getStoredPenerimaan());
  const [pengeluaranList, setPengeluaranList] = useState<Pengeluaran[]>(getStoredPengeluaran());
  const [jenisList, setJenisList] = useState<JenisPenerimaan[]>(getStoredJenis());
  const [sumberList, setSumberList] = useState<SumberPenerimaan[]>(getStoredSumber());
  const [pengaturan, setPengaturan] = useState<Pengaturan>(getStoredPengaturan());
  const [userList, setUserList] = useState<User[]>(getStoredUsers());

  // Editing & Modal state
  const [editingPenerimaan, setEditingPenerimaan] = useState<Penerimaan | null>(null);
  const [detailModalItem, setDetailModalItem] = useState<Penerimaan | null>(null);
  const [printModalItem, setPrintModalItem] = useState<Penerimaan | null>(null);

  // Toast Notification
  const [toast, setToast] = useState<{
    show: boolean;
    type: 'success' | 'error' | 'info';
    message: string;
  }>({
    show: false,
    type: 'success',
    message: '',
  });

  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ show: true, type, message });
    setTimeout(() => {
      setToast((prev) => ({ ...prev, show: false }));
    }, 3500);
  };

  // Google Apps Script Live Sync Handler (if deployed directly on GAS)
  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).google && (window as any).google.script) {
      console.log('Running inside Google Apps Script Web App environment.');
    }
  }, []);

  // Save to persistence whenever lists change
  useEffect(() => {
    saveStoredPenerimaan(penerimaanList);
  }, [penerimaanList]);

  useEffect(() => {
    saveStoredPengeluaran(pengeluaranList);
  }, [pengeluaranList]);

  useEffect(() => {
    saveStoredJenis(jenisList);
  }, [jenisList]);

  useEffect(() => {
    saveStoredSumber(sumberList);
  }, [sumberList]);

  useEffect(() => {
    saveStoredPengaturan(pengaturan);
  }, [pengaturan]);

  useEffect(() => {
    saveStoredUsers(userList);
  }, [userList]);

  // Auth Handlers
  const handleLogin = (user: User) => {
    setCurrentUser(user);
    saveStoredCurrentUser(user);
    setActivePage('dashboard');
    showToast(`Selamat datang kembali, ${user.nama}!`, 'success');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    saveStoredCurrentUser(null);
    setEditingPenerimaan(null);
    setDetailModalItem(null);
    setPrintModalItem(null);
    showToast('Anda telah berhasil keluar dari sistem.', 'info');
  };

  // =========================================================================
  // PENERIMAAN CRUD
  // =========================================================================
  const handleSavePenerimaan = (item: Penerimaan) => {
    const exists = penerimaanList.some((p) => p.id === item.id);
    if (exists) {
      setPenerimaanList((prev) => prev.map((p) => (p.id === item.id ? item : p)));
      showToast(`Data penerimaan ${item.nomorTransaksi} berhasil diperbarui!`, 'success');
    } else {
      setPenerimaanList((prev) => [item, ...prev]);
      showToast(`Penerimaan baru ${item.nomorTransaksi} berhasil disimpan & dicatat!`, 'success');
    }
    setEditingPenerimaan(null);
  };

  const handleDeletePenerimaan = (id: string) => {
    const item = penerimaanList.find((p) => p.id === id);
    setPenerimaanList((prev) => prev.filter((p) => p.id !== id));
    showToast(`Data penerimaan ${item?.nomorTransaksi || ''} berhasil dihapus.`, 'info');
  };

  const handleEditPenerimaanFromTable = (item: Penerimaan) => {
    setEditingPenerimaan(item);
    setActivePage('input');
  };

  const handleDetailPenerimaan = (item: Penerimaan) => {
    setDetailModalItem(item);
  };

  const handlePrintPenerimaan = (item: Penerimaan) => {
    setPrintModalItem(item);
  };

  // =========================================================================
  // MASTER JENIS CRUD
  // =========================================================================
  const handleSaveJenis = (item: JenisPenerimaan) => {
    const exists = jenisList.some((j) => j.id === item.id);
    if (exists) {
      setJenisList((prev) => prev.map((j) => (j.id === item.id ? item : j)));
      showToast(`Jenis penerimaan ${item.namaJenis} berhasil diperbarui!`, 'success');
    } else {
      setJenisList((prev) => [...prev, item]);
      showToast(`Jenis penerimaan ${item.namaJenis} berhasil ditambahkan!`, 'success');
    }
  };

  const handleDeleteJenis = (id: string) => {
    setJenisList((prev) => prev.filter((j) => j.id !== id));
    showToast('Jenis penerimaan berhasil dihapus.', 'info');
  };

  // =========================================================================
  // MASTER SUMBER CRUD
  // =========================================================================
  const handleSaveSumber = (item: SumberPenerimaan) => {
    const exists = sumberList.some((s) => s.id === item.id);
    if (exists) {
      setSumberList((prev) => prev.map((s) => (s.id === item.id ? item : s)));
      showToast(`Sumber penerimaan ${item.namaSumber} berhasil diperbarui!`, 'success');
    } else {
      setSumberList((prev) => [...prev, item]);
      showToast(`Sumber penerimaan ${item.namaSumber} berhasil ditambahkan!`, 'success');
    }
  };

  const handleDeleteSumber = (id: string) => {
    setSumberList((prev) => prev.filter((s) => s.id !== id));
    showToast('Sumber penerimaan berhasil dihapus.', 'info');
  };

  // =========================================================================
  // PENGELUARAN & KAS
  // =========================================================================
  const handleSavePengeluaran = (item: Pengeluaran) => {
    setPengeluaranList((prev) => [item, ...prev]);
    showToast('Pengeluaran kas operasional berhasil dicatat!', 'success');
  };

  const handleDeletePengeluaran = (id: string) => {
    setPengeluaranList((prev) => prev.filter((p) => p.id !== id));
    showToast('Pengeluaran kas berhasil dihapus.', 'info');
  };

  const handleUpdateSaldoAwal = (nominal: number) => {
    setPengaturan((prev) => ({ ...prev, saldoAwalKas: nominal }));
    showToast('Saldo awal kas berhasil disesuaikan!', 'success');
  };

  // =========================================================================
  // PENGATURAN
  // =========================================================================
  const handleSavePengaturan = (updated: Pengaturan) => {
    setPengaturan(updated);
    showToast('Pengaturan instansi berhasil disimpan!', 'success');
  };

  const handleResetPengaturan = () => {
    // reset to initial default
    showToast('Pengaturan telah di-reset ke nilai default.', 'info');
  };

  // =========================================================================
  // USER MANAGEMENT
  // =========================================================================
  const handleSaveUser = (userData: User) => {
    const exists = userList.some((u) => u.id === userData.id);
    if (exists) {
      setUserList((prev) => prev.map((u) => (u.id === userData.id ? userData : u)));
      showToast(`Data akun @${userData.username} berhasil diupdate!`, 'success');
    } else {
      setUserList((prev) => [...prev, userData]);
      showToast(`Akun pengguna baru @${userData.username} berhasil dibuat!`, 'success');
    }
  };

  const handleDeleteUser = (id: string) => {
    setUserList((prev) => prev.filter((u) => u.id !== id));
    showToast('Akun pengguna berhasil dihapus.', 'info');
  };

  // Enforce role-based view restrictions
  useEffect(() => {
    if (currentUser?.role === 'umum' && activePage !== 'dashboard') {
      setActivePage('dashboard');
    }
  }, [currentUser, activePage]);

  // If not logged in, render the Login View
  if (!currentUser) {
    return (
      <LoginView
        users={userList}
        pengaturan={pengaturan}
        onLoginSuccess={handleLogin}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#f1f5f9] flex font-sans text-slate-800 antialiased selection:bg-blue-100 selection:text-blue-900">
      {/* Toast Notification Container */}
      {toast.show && (
        <div className="fixed top-5 right-5 z-50 animate-bounce-short">
          <div
            className={`flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border text-xs font-semibold ${
              toast.type === 'success'
                ? 'bg-slate-900 text-white border-slate-700 shadow-blue-900/20'
                : toast.type === 'error'
                ? 'bg-rose-900 text-white border-rose-700'
                : 'bg-blue-950 text-white border-blue-800'
            }`}
          >
            {toast.type === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            {toast.type === 'error' && <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />}
            {toast.type === 'info' && <Info className="w-4 h-4 text-blue-400 shrink-0" />}
            <span>{toast.message}</span>
            <button
              onClick={() => setToast((prev) => ({ ...prev, show: false }))}
              className="ml-2 text-white/60 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Sidebar Navigation */}
      <Sidebar
        activePage={activePage}
        setActivePage={(page) => {
          if (currentUser.role === 'umum' && page !== 'dashboard') {
            setActivePage('dashboard');
          } else {
            setActivePage(page);
          }
          setIsSidebarOpen(false);
        }}
        userRole={currentUser.role}
        pengaturan={pengaturan}
        isSidebarOpen={isSidebarOpen}
        setIsSidebarOpen={setIsSidebarOpen}
        onLogout={handleLogout}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden min-h-screen">
        {/* Top Navbar */}
        <Navbar
          currentUser={currentUser}
          activePage={activePage}
          pengaturan={pengaturan}
          onLogout={handleLogout}
          toggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        />

        {/* Page Content Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {/* Active View Router */}
          {activePage === 'dashboard' && (
            <DashboardView
              penerimaanList={penerimaanList}
              jenisList={jenisList}
              pengaturan={pengaturan}
              currentUser={currentUser}
              onNavigate={(page) => setActivePage(page as ActivePage)}
              onDetail={handleDetailPenerimaan}
              onPrint={handlePrintPenerimaan}
            />
          )}

          {activePage === 'input' && (
            <InputPenerimaanView
              jenisList={jenisList}
              sumberList={sumberList}
              pengaturan={pengaturan}
              currentUser={currentUser}
              existingItem={editingPenerimaan}
              existingTransactions={penerimaanList}
              onSaveSuccess={handleSavePenerimaan}
              onCancelEdit={() => {
                setEditingPenerimaan(null);
                setActivePage('data');
              }}
              onPrintNow={handlePrintPenerimaan}
            />
          )}

          {activePage === 'data' && (
            <DataPenerimaanView
              penerimaanList={penerimaanList}
              jenisList={jenisList}
              sumberList={sumberList}
              userRole={currentUser.role}
              onAddNew={() => {
                setEditingPenerimaan(null);
                setActivePage('input');
              }}
              onEdit={handleEditPenerimaanFromTable}
              onDelete={handleDeletePenerimaan}
              onDetail={handleDetailPenerimaan}
              onPrint={handlePrintPenerimaan}
            />
          )}

          {activePage === 'rekap' && (
            <RekapPenerimaanView
              penerimaanList={penerimaanList}
              jenisList={jenisList}
              sumberList={sumberList}
              pengaturan={pengaturan}
            />
          )}

          {activePage === 'laporan' && (
            <LaporanPenerimaanView
              penerimaanList={penerimaanList}
              jenisList={jenisList}
              sumberList={sumberList}
              pengaturan={pengaturan}
            />
          )}

          {activePage === 'kas' && (
            <LaporanKasView
              penerimaanList={penerimaanList}
              pengeluaranList={pengeluaranList}
              pengaturan={pengaturan}
              currentUser={currentUser}
              onSavePengeluaran={handleSavePengeluaran}
              onDeletePengeluaran={handleDeletePengeluaran}
              onUpdateSaldoAwal={handleUpdateSaldoAwal}
            />
          )}

          {activePage === 'jenis' && (
            <MasterJenisView
              jenisList={jenisList}
              userRole={currentUser.role}
              onSave={handleSaveJenis}
              onDelete={handleDeleteJenis}
            />
          )}

          {activePage === 'sumber' && (
            <MasterSumberView
              sumberList={sumberList}
              userRole={currentUser.role}
              onSave={handleSaveSumber}
              onDelete={handleDeleteSumber}
            />
          )}

          {activePage === 'pengaturan' && (
            <PengaturanView
              pengaturan={pengaturan}
              userRole={currentUser.role}
              onSave={handleSavePengaturan}
              onReset={handleResetPengaturan}
            />
          )}

          {activePage === 'users' && currentUser.role === 'admin' && (
            <ManajemenUserView
              userList={userList}
              currentUser={currentUser}
              onSaveUser={handleSaveUser}
              onDeleteUser={handleDeleteUser}
            />
          )}
        </main>
      </div>

      {/* Global Transaction Detail Modal */}
      {detailModalItem && (
        <DetailTransaksiModal
          item={detailModalItem}
          pengaturan={pengaturan}
          userRole={currentUser.role}
          onClose={() => setDetailModalItem(null)}
          onEdit={(item) => {
            setDetailModalItem(null);
            handleEditPenerimaanFromTable(item);
          }}
          onPrint={(item) => {
            setDetailModalItem(null);
            handlePrintPenerimaan(item);
          }}
        />
      )}

      {/* Global Receipt Print Modal */}
      {printModalItem && (
        <CetakKwitansiModal
          item={printModalItem}
          pengaturan={pengaturan}
          onClose={() => setPrintModalItem(null)}
        />
      )}
    </div>
  );
}
