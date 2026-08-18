import React, { useState, useMemo } from 'react';
import {
  Shield,
  Plus,
  Search,
  Edit2,
  Trash2,
  KeyRound,
  CheckCircle2,
  XCircle,
  UserCheck,
  UserX,
  AlertTriangle,
  X,
  Save,
  Lock,
  User as UserIcon,
} from 'lucide-react';
import { User, UserRole, MasterStatus } from '../types';

interface ManajemenUserViewProps {
  userList: User[];
  currentUser: User;
  onSaveUser: (user: User) => void;
  onDeleteUser: (id: string) => void;
}

export const ManajemenUserView: React.FC<ManajemenUserViewProps> = ({
  userList,
  currentUser,
  onSaveUser,
  onDeleteUser,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deleteConfirmUser, setDeleteConfirmUser] = useState<User | null>(null);
  const [isResetPasswordModalOpen, setIsResetPasswordModalOpen] = useState<boolean>(false);
  const [resettingUser, setResettingUser] = useState<User | null>(null);
  const [newPassword, setNewPassword] = useState<string>('');

  // Form states
  const [nama, setNama] = useState<string>('');
  const [username, setUsername] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [role, setRole] = useState<UserRole>('petugas');
  const [status, setStatus] = useState<MasterStatus>('aktif');
  const [formError, setFormError] = useState<string>('');

  const filteredUsers = useMemo(() => {
    return userList.filter((u) => {
      if (!searchTerm) return true;
      const q = searchTerm.toLowerCase();
      return (
        u.nama.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
      );
    });
  }, [userList, searchTerm]);

  const handleOpenAdd = () => {
    setEditingUser(null);
    setNama('');
    setUsername('');
    setPassword('');
    setRole('petugas');
    setStatus('aktif');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (user: User) => {
    setEditingUser(user);
    setNama(user.nama);
    setUsername(user.username);
    setPassword(user.password);
    setRole(user.role);
    setStatus(user.status);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenResetPassword = (user: User) => {
    setResettingUser(user);
    setNewPassword('');
    setIsResetPasswordModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!nama.trim()) {
      setFormError('Nama lengkap wajib diisi!');
      return;
    }
    if (!username.trim()) {
      setFormError('Username wajib diisi!');
      return;
    }
    if (!editingUser && !password.trim()) {
      setFormError('Password awal wajib diisi!');
      return;
    }

    // Check duplicate username
    const existing = userList.find(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase() && (!editingUser || u.id !== editingUser.id)
    );
    if (existing) {
      setFormError('Username ini sudah digunakan oleh akun lain!');
      return;
    }

    const userData: User = {
      id: editingUser ? editingUser.id : `USER-${Date.now().toString().slice(-6)}`,
      nama: nama.trim(),
      username: username.trim().toLowerCase(),
      password: password.trim() || (editingUser ? editingUser.password : '123456'),
      role,
      status,
      createdAt: editingUser ? editingUser.createdAt : new Date().toISOString().slice(0, 19).replace('T', ' '),
      lastLogin: editingUser ? editingUser.lastLogin : undefined,
    };

    onSaveUser(userData);
    setIsModalOpen(false);
  };

  const handleResetPasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!resettingUser || !newPassword.trim()) return;

    const updated: User = {
      ...resettingUser,
      password: newPassword.trim(),
    };

    onSaveUser(updated);
    setIsResetPasswordModalOpen(false);
    setResettingUser(null);
  };

  const handleToggleStatus = (user: User) => {
    if (user.id === currentUser.id) {
      alert('Anda tidak dapat menonaktifkan akun yang sedang digunakan saat ini.');
      return;
    }
    const updated: User = {
      ...user,
      status: user.status === 'aktif' ? 'nonaktif' : 'aktif',
    };
    onSaveUser(updated);
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-emerald-100 text-emerald-800 rounded-lg">
              <Shield className="w-5 h-5" />
            </span>
            <h1 className="text-lg font-bold text-slate-900">
              Manajemen Pengguna & Hak Akses
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Kelola akun petugas kasir, otorisasi bendahara, dan administrator sistem
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-xs transition-all active:scale-95 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          + Tambah Pengguna
        </button>
      </div>

      {/* Filter & Search */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex items-center justify-between gap-3 text-xs">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Cari nama, username, role..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 text-slate-800 placeholder:text-slate-400 focus:ring-2 focus:ring-emerald-500"
          />
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold uppercase text-[10px] tracking-wider">
                <th className="py-3 px-4 text-center w-12">No</th>
                <th className="py-3 px-4 min-w-[160px]">Nama Lengkap</th>
                <th className="py-3 px-4 min-w-[120px]">Username</th>
                <th className="py-3 px-4 text-center w-28">Hak Akses (Role)</th>
                <th className="py-3 px-4 text-center w-28">Status Akun</th>
                <th className="py-3 px-4 text-center w-36">Aksi & Keamanan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredUsers.map((user, idx) => (
                <tr key={user.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4 text-center font-mono text-slate-400 font-semibold">
                    {idx + 1}
                  </td>
                  <td className="py-3 px-4 font-bold text-slate-900 flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xs uppercase">
                      {user.nama.charAt(0)}
                    </div>
                    <div>
                      <span>{user.nama}</span>
                      {user.id === currentUser.id && (
                        <span className="ml-2 px-1.5 py-0.5 rounded-sm bg-emerald-100 text-emerald-800 text-[9px] font-bold">
                          Akun Anda
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono font-medium text-slate-700">
                    @{user.username}
                  </td>
                  <td className="py-3 px-4 text-center">
                    <span
                      className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        user.role === 'admin'
                          ? 'bg-purple-50 text-purple-700 border border-purple-200'
                          : user.role === 'petugas'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'bg-slate-100 text-slate-700 border border-slate-200'
                      }`}
                    >
                      {user.role === 'admin'
                        ? 'ADMINISTRATOR'
                        : user.role === 'petugas'
                        ? 'PETUGAS KASIR'
                        : 'PENGGUNA UMUM (VIEWER)'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <button
                      onClick={() => handleToggleStatus(user)}
                      title="Klik untuk ubah status"
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer transition-all hover:opacity-80 ${
                        user.status === 'aktif'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {user.status === 'aktif' ? (
                        <UserCheck className="w-3 h-3 text-emerald-600" />
                      ) : (
                        <UserX className="w-3 h-3 text-rose-500" />
                      )}
                      {user.status.toUpperCase()}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(user)}
                        title="Edit Profil User"
                        className="p-1.5 rounded-lg text-slate-600 hover:text-indigo-700 hover:bg-indigo-50"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleOpenResetPassword(user)}
                        title="Reset Password"
                        className="p-1.5 rounded-lg text-slate-600 hover:text-amber-700 hover:bg-amber-50"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                      </button>

                      {user.id !== currentUser.id && (
                        <button
                          onClick={() => setDeleteConfirmUser(user)}
                          title="Hapus Akun User"
                          className="p-1.5 rounded-lg text-slate-600 hover:text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add / Edit User */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-scale-up space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="font-bold text-slate-900 text-sm">
                {editingUser ? 'Edit Pengguna' : 'Tambah Pengguna Baru'}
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

            <form onSubmit={handleFormSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1 text-[11px]">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="Contoh: Ahmad Fauzi, S.Kom."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1 text-[11px]">
                  Username Login *
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Contoh: ahmad.fauzi"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              {!editingUser && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1 text-[11px]">
                    Password Akun *
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1 text-[11px]">
                    Hak Akses (Role)
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="petugas">Petugas Kasir</option>
                    <option value="admin">Administrator</option>
                    <option value="umum">Pengguna Umum (Hanya Dashboard)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1 text-[11px]">
                    Status Akun
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as MasterStatus)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="aktif">Aktif</option>
                    <option value="nonaktif">Nonaktif</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold"
                >
                  Simpan Pengguna
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Reset Password */}
      {isResetPasswordModalOpen && resettingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 animate-scale-up space-y-3">
            <h3 className="font-bold text-slate-900 text-sm">
              Reset Password: {resettingUser.nama}
            </h3>
            <form onSubmit={handleResetPasswordSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1 text-[10px]">
                  Password Baru
                </label>
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Masukkan password baru..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsResetPasswordModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-amber-600 text-white font-bold"
                >
                  Update Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete User Modal */}
      {deleteConfirmUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-2xl border border-slate-200 animate-scale-up space-y-3">
            <div className="flex items-center gap-2 text-rose-600">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="font-bold text-slate-900 text-sm">Hapus Akun Pengguna?</h3>
            </div>
            <p className="text-xs text-slate-600">
              Apakah Anda yakin ingin menghapus user <strong className="text-slate-900">{deleteConfirmUser.nama}</strong> (@{deleteConfirmUser.username})? Tindakan ini tidak dapat dibatalkan.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmUser(null)}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  onDeleteUser(deleteConfirmUser.id);
                  setDeleteConfirmUser(null);
                }}
                className="px-3 py-1.5 rounded-lg bg-rose-600 text-white text-xs font-bold"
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
