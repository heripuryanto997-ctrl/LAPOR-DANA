import React, { useState } from 'react';
import {
  Lock,
  User as UserIcon,
  Eye,
  EyeOff,
  Building2,
  Shield,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { User, Pengaturan } from '../types';

interface LoginViewProps {
  onLoginSuccess?: (user: User) => void;
  onLogin?: (user: User) => void;
  users: User[];
  pengaturan: Pengaturan;
}

export const LoginView: React.FC<LoginViewProps> = ({
  onLoginSuccess,
  onLogin,
  users,
  pengaturan,
}) => {
  const [username, setUsername] = useState<string>('admin');
  const [password, setPassword] = useState<string>('admin123');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!username.trim()) {
      setErrorMsg('Silakan masukkan username Anda.');
      return;
    }
    if (!password) {
      setErrorMsg('Silakan masukkan password Anda.');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      const found = users.find(
        (u) =>
          u.username.toLowerCase() === username.trim().toLowerCase() &&
          u.password === password
      );

      if (!found) {
        setLoading(false);
        setErrorMsg('Username atau Password tidak cocok!');
        return;
      }

      if (found.status === 'nonaktif') {
        setLoading(false);
        setErrorMsg('Akun pengguna Anda saat ini sedang dinonaktifkan oleh Administrator.');
        return;
      }

      setLoading(false);
      if (onLoginSuccess) onLoginSuccess(found);
      if (onLogin) onLogin(found);
    }, 400);
  };

  const handleQuickLogin = (uname: string, pass: string) => {
    setUsername(uname);
    setPassword(pass);
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden text-slate-100">
      {/* Subtle blue background glow */}
      <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        {/* Header Branding */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-600 text-white shadow-xl shadow-blue-500/25 mb-4 ring-4 ring-blue-500/20 font-black text-2xl">
            {pengaturan.logo ? (
              <img
                src={pengaturan.logo}
                alt="Logo"
                className="w-10 h-10 object-contain"
              />
            ) : (
              'K'
            )}
          </div>
          <h2 className="text-xl font-black tracking-tight text-white uppercase">
            FINANSA PRO
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            {pengaturan.namaInstansi || 'Sistem Laporan Penerimaan Keuangan'}
          </p>
        </div>

        {/* Bento Login Card */}
        <div className="mt-7 bg-white py-8 px-6 shadow-2xl rounded-2xl sm:px-10 border border-slate-200 text-slate-800">
          <form className="space-y-4" onSubmit={handleLoginSubmit}>
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2 animate-shake">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Field Username */}
            <div>
              <label
                htmlFor="username"
                className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5"
              >
                Username
              </label>
              <div className="relative rounded-xl shadow-2xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <UserIcon className="h-4 w-4" />
                </div>
                <input
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username Anda..."
                  className="block w-full pl-10 pr-3 py-2.5 sm:text-sm rounded-xl border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Field Password */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="password"
                  className="block text-xs font-bold text-slate-500 uppercase tracking-widest"
                >
                  Password
                </label>
              </div>
              <div className="relative rounded-xl shadow-2xs">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                  <Lock className="h-4 w-4" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password Anda..."
                  className="block w-full pl-10 pr-10 py-2.5 sm:text-sm rounded-xl border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 focus:outline-hidden"
                  tabIndex={-1}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                id="btn-submit-login"
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 rounded-xl shadow-md shadow-blue-600/20 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 focus:outline-hidden focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all active:scale-98 disabled:opacity-70 cursor-pointer"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>Masuk ke Dashboard</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Quick Demo Credentials */}
          <div className="mt-6 pt-5 border-t border-slate-100 text-xs">
            <p className="font-bold text-slate-500 uppercase tracking-wider text-[11px] mb-2.5 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-blue-600" />
              Pilihan Akun Demo (Klik untuk mengisi):
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleQuickLogin('admin', 'admin123')}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  username === 'admin'
                    ? 'border-blue-600 bg-blue-50/80 text-blue-900 font-bold'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Admin</span>
                  {username === 'admin' && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                  )}
                </div>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                  admin / admin123
                </p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('petugas', 'petugas123')}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  username === 'petugas'
                    ? 'border-blue-600 bg-blue-50/80 text-blue-900 font-bold'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">Petugas</span>
                  {username === 'petugas' && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                  )}
                </div>
                <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                  petugas / petugas123
                </p>
              </button>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <p className="mt-6 text-center text-xs text-slate-500">
          FINANSA PRO • Sistem Laporan Penerimaan Keuangan Terintegrasi
        </p>
      </div>
    </div>
  );
};
