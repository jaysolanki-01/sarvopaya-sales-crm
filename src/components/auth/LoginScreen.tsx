import React, { useState } from 'react';
import {
  Lock,
  Mail,
  ArrowRight,
  ShieldCheck,
  Eye,
  EyeOff,
  AlertCircle,
  UserCheck,
  UserPlus,
  Clock,
  CheckCircle2,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { SarvopayaLogo } from '../common/SarvopayaLogo';
import { UserAvatar } from '../common/UserAvatar';
import { UserRole } from '../../types';

export const LoginScreen: React.FC = () => {
  const { login, registerAccessRequest, users } = useAuth();

  const [mode, setMode] = useState<'LOGIN' | 'REQUEST_ACCESS'>('LOGIN');

  // Login Form State
  const [email, setEmail] = useState('jay.sarvopaya@gmail.com');
  const [password, setPassword] = useState('AdminPassword@2026');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // Request Access Form State
  const [reqName, setReqName] = useState('');
  const [reqEmail, setReqEmail] = useState('');
  const [reqPhone, setReqPhone] = useState('');
  const [reqRole, setReqRole] = useState<UserRole>('SALES_EXECUTIVE');
  const [reqTitle, setReqTitle] = useState('Sales Executive');
  const [reqPassword, setReqPassword] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    setTimeout(() => {
      const res = login(email, password);
      if (!res.success) {
        setError(res.error || 'Authentication rejected. Email is required and access must be approved.');
      }
      setLoading(false);
    }, 250);
  };

  const handleRequestAccess = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!reqEmail.trim() || !reqName.trim()) {
      setError('Official corporate email and full name are required to submit an access request.');
      return;
    }

    const res = registerAccessRequest({
      name: reqName,
      email: reqEmail,
      phone: reqPhone,
      role: reqRole,
      title: reqTitle,
      password: reqPassword || 'Sarvopaya@2026',
    });

    if (!res.success) {
      setError(res.error || 'Failed to submit request.');
    } else {
      setSuccessMsg(res.message || 'Access request received! Awaiting Administrator (Jay) approval.');
      setReqName('');
      setReqEmail('');
      setReqPhone('');
      setReqPassword('');
      setMode('LOGIN');
    }
  };

  const handleQuickFill = (userId: string) => {
    const u = users.find((x) => x.id === userId);
    if (u) {
      setEmail(u.email);
      setPassword(u.password || 'Sarvopaya@2026');
      setError(null);
      setSuccessMsg(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center items-center p-4">
      {/* Container */}
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="flex justify-center px-4">
            <SarvopayaLogo variant="horizontal" className="h-12 w-auto max-w-[280px]" />
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-200/70 border border-slate-300/80 text-[10px] font-bold text-slate-700 uppercase tracking-wider">
            <span className="w-1.5 h-1.5 rounded-full bg-[#E53935]" />
            <span>Enterprise Sales Operating System</span>
          </div>
          <p className="text-xs text-slate-500">
            Strict Corporate Access Control · Mandatory Email Authentication · Admin Authorization Required
          </p>
        </div>

        {/* Tab Toggle: Sign In vs Request Access */}
        <div className="flex bg-slate-200/80 p-1 rounded-xl text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setMode('LOGIN');
              setError(null);
            }}
            className={`flex-1 py-2 rounded-lg transition-all cursor-pointer ${
              mode === 'LOGIN' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Authorized Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('REQUEST_ACCESS');
              setError(null);
            }}
            className={`flex-1 py-2 rounded-lg transition-all cursor-pointer ${
              mode === 'REQUEST_ACCESS' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Request Access
          </button>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-5">
          {error && (
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-xs text-red-900 flex items-start gap-2.5 animate-in fade-in">
              <ShieldAlert className="w-4 h-4 text-[#E53935] shrink-0 mt-0.5" />
              <span className="leading-relaxed">{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-start gap-2.5 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{successMsg}</span>
            </div>
          )}

          {mode === 'LOGIN' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Corporate Email Address <span className="text-[#E53935]">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#E53935]/20 focus:border-[#E53935] bg-white font-medium"
                  />
                </div>
                <span className="text-[10px] text-slate-400 block mt-1">
                  Email is required. Only pre-approved email accounts can log in.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Account Password <span className="text-[#E53935]">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-9 pr-10 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#E53935]/20 focus:border-[#E53935] font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#0F1115] hover:bg-black text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer active:scale-[0.99] disabled:opacity-60"
              >
                <span>{loading ? 'Verifying Authorization...' : 'Sign In with Email Credential'}</span>
                <ArrowRight className="w-4 h-4 text-[#E53935]" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRequestAccess} className="space-y-3.5 text-xs">
              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-[11px] flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-700 shrink-0" />
                <span>
                  Admin approval required. Submitting this form creates a pending request. The Administrator must approve your email before you can log in.
                </span>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Full Employee Name <span className="text-[#E53935]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={reqName}
                  onChange={(e) => setReqName(e.target.value)}
                  placeholder="e.g. Vikram Batra"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Official Corporate Email <span className="text-[#E53935]">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={reqEmail}
                  onChange={(e) => setReqEmail(e.target.value)}
                  placeholder="vikram@sarvopaya.com"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={reqPhone}
                    onChange={(e) => setReqPhone(e.target.value)}
                    placeholder="+91 98000 00000"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Desired Password</label>
                  <input
                    type="password"
                    value={reqPassword}
                    onChange={(e) => setReqPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Requested Role</label>
                  <select
                    value={reqRole}
                    onChange={(e) => setReqRole(e.target.value as UserRole)}
                    className="w-full px-2.5 py-2 border border-slate-300 rounded-xl bg-white"
                  >
                    <option value="SALES_EXECUTIVE">Sales Executive (Isolated)</option>
                    <option value="ADMIN">Administrator</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Job Title</label>
                  <input
                    type="text"
                    value={reqTitle}
                    onChange={(e) => setReqTitle(e.target.value)}
                    placeholder="Sales Associate"
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#0F1115] hover:bg-black text-white text-xs font-bold rounded-xl shadow-xs transition-all cursor-pointer"
              >
                <UserPlus className="w-4 h-4 text-[#E53935]" />
                <span>Submit for Admin Approval</span>
              </button>
            </form>
          )}

          {/* Role Isolation Note */}
          <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex items-center gap-1.5 justify-center text-center">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>Zero unauthorized access. Admin (Jay) holds final approval authority.</span>
          </div>
        </div>

        {/* Quick Demo Pre-Approved Credentials Roster for Testing */}
        <div className="bg-slate-100/80 rounded-2xl border border-slate-200/80 p-4 space-y-2">
          <div className="flex items-center justify-between text-[10px] uppercase font-bold text-slate-500 tracking-wider">
            <span>Pre-Approved Verified Accounts</span>
            <span className="text-emerald-700 font-bold">Admin Authorized</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {users
              .filter((u) => u.status === 'ACTIVE')
              .map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleQuickFill(u.id)}
                  className="p-2.5 bg-white rounded-xl border border-slate-200/80 text-left hover:border-slate-400 transition-colors shadow-2xs group cursor-pointer"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <UserAvatar user={u} size="xs" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-900 group-hover:text-[#E53935] transition-colors truncate text-xs">
                          {u.name}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.2 rounded shrink-0 ${
                            u.role === 'ADMIN'
                              ? 'bg-red-50 text-red-700'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {u.role === 'ADMIN' ? 'Owner' : 'Sales Rep'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-slate-600 truncate">
                    Email: <strong className="text-slate-800">{u.email}</strong>
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    Pass: <span className="font-mono">{u.password || 'Sarvopaya@2026'}</span>
                  </div>
                </button>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};
