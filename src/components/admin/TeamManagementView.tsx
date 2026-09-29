import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Mail,
  Phone,
  ShieldCheck,
  CheckCircle2,
  Trash2,
  KeyRound,
  X,
  Lock,
  Edit3,
  Eye,
  EyeOff,
  UserCheck,
  Shield,
  Key,
  Copy,
  Check,
  AlertTriangle,
  UserX,
  ShieldAlert,
  Clock,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useCRMData } from '../../contexts/CRMDataContext';
import { User, UserRole, UserStatus } from '../../types';
import { formatCurrency, formatDate } from '../../utils/timezone';
import { UserAvatar } from '../common/UserAvatar';

export const TeamManagementView: React.FC = () => {
  const {
    users,
    pendingUsers,
    currentUser,
    isAdmin,
    createUser,
    deleteUser,
    updateUserCredentials,
    approveUser,
    rejectUser,
  } = useAuth();
  const { leads } = useCRMData();

  const [activeTab, setActiveTab] = useState<'roster' | 'pending'>('roster');
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Add User State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('SalesPass@2026');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState<UserRole>('SALES_EXECUTIVE');
  const [title, setTitle] = useState('Sales Executive');

  // Edit User State
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editPassword, setEditPassword] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('SALES_EXECUTIVE');
  const [editTitle, setEditTitle] = useState('');
  const [editStatus, setEditStatus] = useState<UserStatus>('ACTIVE');

  // Password visibility & notifications
  const [visiblePasswords, setVisiblePasswords] = useState<{ [key: string]: boolean }>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [successNotice, setSuccessNotice] = useState<string | null>(null);

  const togglePasswordVisibility = (userId: string) => {
    setVisiblePasswords((prev) => ({
      ...prev,
      [userId]: !prev[userId],
    }));
  };

  const handleCopyCredentials = (u: User) => {
    const credText = `Sarvopaya CRM Login Credentials\nName: ${u.name}\nEmail: ${u.email}\nPassword: ${u.password || 'Sarvopaya@2026'}\nRole: ${u.role === 'ADMIN' ? 'Administrator' : 'Sales Executive'}`;
    navigator.clipboard.writeText(credText);
    setCopiedId(u.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleCreateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      alert('Official corporate email and employee name are mandatory.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      alert('Please enter a valid corporate email format (e.g. name@company.com).');
      return;
    }

    const newUser = createUser({
      name,
      email: email.trim().toLowerCase(),
      username: username || email.trim().toLowerCase().split('@')[0],
      password: password || 'SalesPass@2026',
      phone: phone || '+91 98000 00000',
      role,
      title: title || (role === 'ADMIN' ? 'Sales Manager' : 'Sales Executive'),
    });

    setSuccessNotice(
      `Authorized account provisioned for ${newUser.name}. Login Email: "${newUser.email}", Password: "${newUser.password}". Pre-approved by Admin.`
    );
    setShowAddUserModal(false);
    setName('');
    setEmail('');
    setUsername('');
    setPassword('SalesPass@2026');
    setPhone('');
    setTitle('Sales Executive');
    setRole('SALES_EXECUTIVE');

    setTimeout(() => {
      setSuccessNotice(null);
    }, 7000);
  };

  const openEditModal = (u: User) => {
    setEditingUser(u);
    setEditName(u.name);
    setEditEmail(u.email);
    setEditUsername(u.username);
    setEditPassword(u.password || '');
    setEditPhone(u.phone);
    setEditRole(u.role);
    setEditTitle(u.title);
    setEditStatus(u.status);
  };

  const handleUpdateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    if (!editEmail.trim()) {
      alert('Corporate email address cannot be empty.');
      return;
    }

    updateUserCredentials(editingUser.id, {
      name: editName,
      email: editEmail.trim().toLowerCase(),
      username: editUsername,
      password: editPassword,
      phone: editPhone,
      role: editRole,
      title: editTitle,
      status: editStatus,
    });

    setSuccessNotice(`Credentials & authorization updated for ${editName}.`);
    setEditingUser(null);

    setTimeout(() => {
      setSuccessNotice(null);
    }, 4000);
  };

  const handleApprove = (u: User) => {
    approveUser(u.id);
    setSuccessNotice(`Authorized ${u.name} (${u.email})! They can now log in with their corporate email credentials.`);
    setTimeout(() => setSuccessNotice(null), 5000);
  };

  const handleReject = (u: User) => {
    if (confirm(`Reject and delete access request from ${u.name} (${u.email})?`)) {
      rejectUser(u.id);
      setSuccessNotice(`Access request for ${u.email} was rejected and purged.`);
      setTimeout(() => setSuccessNotice(null), 4000);
    }
  };

  const activeUsers = users.filter((u) => u.status !== 'PENDING_APPROVAL');

  return (
    <div className="space-y-5">
      {/* Header & Access Control Notice */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#E53935]" />
            <h2 className="text-lg font-bold text-slate-900 tracking-tight">
              Corporate Access & Credential Administration
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Mandatory corporate email verification. No random users can log in without your explicit Administrator authorization.
          </p>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={() => setShowAddUserModal(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0F1115] hover:bg-black text-white text-xs font-bold rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              <UserPlus className="w-4 h-4 text-[#E53935]" />
              <span>Provision & Authorize User</span>
            </button>
          </div>
        )}
      </div>

      {/* Access Control Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('roster')}
            className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              activeTab === 'roster'
                ? 'bg-[#0F1115] text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
            }`}
          >
            Authorized Team Accounts ({activeUsers.length})
          </button>

          <button
            onClick={() => setActiveTab('pending')}
            className={`px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2 ${
              activeTab === 'pending'
                ? 'bg-[#E53935] text-white shadow-2xs'
                : 'text-slate-600 hover:text-slate-900 bg-white border border-slate-200'
            }`}
          >
            <span>Pending Admin Approval</span>
            {pendingUsers.length > 0 && (
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeTab === 'pending' ? 'bg-white text-[#E53935]' : 'bg-red-500 text-white'
              }`}>
                {pendingUsers.length}
              </span>
            )}
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500">
          <Shield className="w-3.5 h-3.5 text-emerald-600" />
          <span>Strict Gatekeeping Active</span>
        </div>
      </div>

      {successNotice && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-center gap-2 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span className="font-semibold">{successNotice}</span>
        </div>
      )}

      {/* PENDING APPROVAL QUEUE TAB */}
      {activeTab === 'pending' && (
        <div className="space-y-4">
          {pendingUsers.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">No Pending Access Requests</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                All user accounts are vetted and authorized. Unregistered and random users cannot log in.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pendingUsers.map((p) => (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border-2 border-amber-300 p-5 shadow-xs space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full inline-block mb-1">
                        Requires Your Approval
                      </span>
                      <h3 className="text-sm font-bold text-slate-900">{p.name}</h3>
                      <p className="text-xs text-slate-500">{p.title} · {p.role === 'ADMIN' ? 'Admin' : 'Sales Rep'}</p>
                    </div>
                    <Clock className="w-5 h-5 text-amber-500" />
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl space-y-1.5 text-xs text-slate-700 border border-slate-200">
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-[#E53935]" />
                      <span>Corporate Email: <strong>{p.email}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>Phone: {p.phone}</span>
                    </div>
                    <div className="text-[10px] text-slate-400 pt-1 border-t border-slate-200">
                      Requested on: {p.requestedAt ? formatDate(p.requestedAt) : 'Recently'}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => handleApprove(p)}
                      className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <UserCheck className="w-4 h-4" />
                      <span>Approve Access</span>
                    </button>
                    <button
                      onClick={() => handleReject(p)}
                      className="py-2 px-3 bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-red-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer flex items-center justify-center gap-1.5 border border-slate-200"
                    >
                      <UserX className="w-4 h-4" />
                      <span>Decline</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* AUTHORIZED TEAM ROSTER TAB */}
      {activeTab === 'roster' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeUsers.map((u) => {
            const repLeads = leads.filter((l) => l.ownerId === u.id);
            const repWon = repLeads.filter((l) => l.stage === 'WON');
            const repPipeline = repLeads
              .filter((l) => l.stage !== 'WON' && l.stage !== 'LOST')
              .reduce((acc, l) => acc + (l.dealValue || 0), 0);
            const repWonRev = repWon.reduce((acc, l) => acc + (l.dealValue || 0), 0);
            const isPassVisible = !!visiblePasswords[u.id];

            return (
              <div
                key={u.id}
                className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs hover:border-slate-300 transition-all flex flex-col justify-between space-y-4"
              >
                <div>
                  {/* User Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <UserAvatar user={u} size="lg" />
                      <div>
                        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                          <span>{u.name}</span>
                          {u.id === currentUser?.id && (
                            <span className="text-[10px] text-emerald-600 font-semibold">(You)</span>
                          )}
                          {u.status === 'INACTIVE' && (
                            <span className="text-[10px] text-red-600 bg-red-50 px-1.5 py-0.5 rounded font-bold">
                              Suspended
                            </span>
                          )}
                        </h3>
                        <p className="text-xs text-slate-500">{u.title}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                              u.role === 'ADMIN'
                                ? 'bg-red-50 text-red-700 border border-red-200'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {u.role === 'ADMIN' ? '👑 Administrator' : 'Sales Executive'}
                          </span>
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                            ✓ Authorized
                          </span>
                        </div>
                      </div>
                    </div>

                    {isAdmin && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEditModal(u)}
                          className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                          title="Update credentials / email"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>

                        {u.id !== 'user-admin' && (
                          <button
                            onClick={() => {
                              if (confirm(`Revoke authorization and delete account for ${u.name}?`)) {
                                deleteUser(u.id);
                              }
                            }}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                            title="Delete User"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Mandatory Email Credential Display */}
                  <div className="mt-3.5 p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2">
                    <div className="flex items-center justify-between text-xs pb-1.5 border-b border-slate-200/70">
                      <span className="font-bold text-slate-700 flex items-center gap-1.5">
                        <Key className="w-3.5 h-3.5 text-[#E53935]" />
                        Official Login Credentials
                      </span>
                      <button
                        onClick={() => handleCopyCredentials(u)}
                        className="text-[10px] font-bold text-slate-500 hover:text-slate-900 inline-flex items-center gap-1 cursor-pointer"
                        title="Copy credentials text"
                      >
                        {copiedId === u.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-700">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>

                    <div className="space-y-1.5 text-xs">
                      <div>
                        <span className="text-[10px] text-slate-400 font-bold uppercase block">
                          Required Login Email
                        </span>
                        <div className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-slate-400" />
                          <span className="font-mono font-bold text-slate-900 select-all">{u.email}</span>
                        </div>
                      </div>

                      <div className="pt-1">
                        <span className="text-[10px] text-slate-400 font-bold uppercase block flex items-center justify-between">
                          <span>Password</span>
                          <button
                            type="button"
                            onClick={() => togglePasswordVisibility(u.id)}
                            className="text-slate-400 hover:text-slate-700"
                          >
                            {isPassVisible ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                          </button>
                        </span>
                        <div className="flex items-center gap-1.5">
                          <Lock className="w-3.5 h-3.5 text-slate-400" />
                          <span className="font-mono font-semibold text-slate-800">
                            {isPassVisible ? u.password || 'Sarvopaya@2026' : '••••••••••••'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-1 text-[11px] text-slate-500 flex flex-wrap items-center justify-between gap-1 border-t border-slate-200/50">
                      <span>Phone: {u.phone}</span>
                      <span>Last login: {u.lastLogin ? formatDate(u.lastLogin) : 'Pending first sign-in'}</span>
                    </div>
                  </div>
                </div>

                {/* Rep Pipeline Scope Stats */}
                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 text-xs">
                  <div className="p-2.5 bg-slate-50 rounded-xl">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      {u.role === 'ADMIN' ? 'Company Pipeline' : 'Assigned Pipeline'}
                    </span>
                    <span className="font-mono font-bold text-slate-900">{formatCurrency(repPipeline)}</span>
                  </div>
                  <div className="p-2.5 bg-emerald-50 rounded-xl">
                    <span className="text-[10px] uppercase font-bold text-emerald-800 block">
                      {u.role === 'ADMIN' ? 'Total Won' : 'Rep Won Deals'}
                    </span>
                    <span className="font-mono font-bold text-emerald-800">{formatCurrency(repWonRev)}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Edit Credentials Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-red-50 text-[#E53935] flex items-center justify-center">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Manage Account & Email Credentials</h3>
                  <p className="text-xs text-slate-500">Update credentials and authorization for {editingUser.name}</p>
                </div>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateUser} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Job Title</label>
                  <input
                    type="text"
                    required
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Required Login Email <span className="text-[#E53935]">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none font-mono"
                />
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
                <div className="text-[11px] font-bold text-slate-700">Security Password</div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 mb-1 uppercase">Password</label>
                  <input
                    type="text"
                    required
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg font-mono bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Role Permission</label>
                  <select
                    value={editRole}
                    disabled={editingUser.id === 'user-admin'}
                    onChange={(e) => setEditRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="SALES_EXECUTIVE">Sales Executive (Isolated)</option>
                    <option value="ADMIN">Administrator (Full Access)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Account Authorization</label>
                  <select
                    value={editStatus}
                    disabled={editingUser.id === 'user-admin'}
                    onChange={(e) => setEditStatus(e.target.value as UserStatus)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white font-semibold"
                  >
                    <option value="ACTIVE">Authorized / Active</option>
                    <option value="PENDING_APPROVAL">Pending Approval (Locked)</option>
                    <option value="INACTIVE">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-3 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0F1115] hover:bg-black text-white font-bold rounded-lg"
                >
                  Save Credentials
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Provision New User Modal */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-red-50 text-[#E53935] flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Provision & Authorize User</h3>
                  <p className="text-xs text-slate-500">Assign corporate email credentials and grant approval</p>
                </div>
              </div>
              <button
                onClick={() => setShowAddUserModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Employee Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Karan Kapoor"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Required Official Email * <span className="text-[#E53935]">(Login Identifier)</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="karan@sarvopaya.com"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98000 00000"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Initial Password *</label>
                  <input
                    type="text"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="SalesPass@2026"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Role Permission</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as UserRole)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="SALES_EXECUTIVE">Sales Executive (Isolated)</option>
                    <option value="ADMIN">Administrator (Company-Wide)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Job Title</label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Sales Associate"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900 text-[11px] flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>
                  Admin-provisioned accounts are automatically marked authorized with strict email login access.
                </span>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-3 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#0F1115] hover:bg-black text-white font-bold rounded-lg"
                >
                  Authorize & Issue Credentials
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
