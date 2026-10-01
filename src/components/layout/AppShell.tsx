import React, { useState } from 'react';
import {
  LayoutDashboard,
  Building,
  Kanban,
  Calendar,
  Clock,
  Users,
  ShieldCheck,
  Settings,
  Bell,
  Search,
  Plus,
  LogOut,
  ChevronDown,
  UserCheck,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import { SarvopayaLogo } from '../common/SarvopayaLogo';
import { UserAvatar } from '../common/UserAvatar';
import { useAuth } from '../../contexts/AuthContext';
import { useCRMData } from '../../contexts/CRMDataContext';
import { DualTimeDisplay } from '../common/DualTimeDisplay';
import { GlobalSearchModal } from '../common/GlobalSearchModal';

interface AppShellProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenAddLead: () => void;
  onSelectLead?: (leadId: string) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  currentView,
  onNavigate,
  onOpenAddLead,
  onSelectLead,
  children,
}) => {
  const { currentUser, isAdmin, users, switchUser, logout } = useAuth();
  const { unreadCount, notifications, markNotificationRead, accessibleLeads } = useCRMData();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showGlobalSearch, setShowGlobalSearch] = useState(false);

  // Fallback user if null
  const activeUser = currentUser || users[0];

  // Admin Navigation Items
  const adminNav = [
    { id: 'dashboard', label: 'Command Center', icon: LayoutDashboard },
    { id: 'leads', label: 'All Leads', icon: Building },
    { id: 'pipeline', label: 'Sales Pipeline', icon: Kanban },
    { id: 'meetings', label: 'Meetings & Demos', icon: Calendar },
    { id: 'followups', label: 'Follow-ups', icon: Clock },
    { id: 'team', label: 'Team & Credentials', icon: Users },
    { id: 'integrations', label: 'Discord & Integrations', icon: Settings },
    { id: 'audit', label: 'Security & Audit', icon: ShieldCheck },
  ];

  // Sales Executive Navigation Items
  const repNav = [
    { id: 'dashboard', label: 'My Cockpit', icon: LayoutDashboard },
    { id: 'leads', label: 'My Leads', icon: Building },
    { id: 'pipeline', label: 'My Pipeline', icon: Kanban },
    { id: 'meetings', label: 'My Meetings', icon: Calendar },
    { id: 'followups', label: 'My Follow-ups', icon: Clock },
  ];

  const navItems = isAdmin ? adminNav : repNav;

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col md:flex-row antialiased font-sans">
      {/* Desktop Left Fixed Sidebar */}
      <aside className="hidden md:flex w-64 flex-col bg-white border-r border-slate-200/90 shrink-0 sticky top-0 h-screen select-none z-30 shadow-[1px_0_12px_rgba(0,0,0,0.02)]">
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <SarvopayaLogo size="sm" />
        </div>

        {/* Global Action Button */}
        <div className="p-4">
          <button
            onClick={onOpenAddLead}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#0F1115] hover:bg-black text-white text-xs font-bold rounded-xl transition-all shadow-xs hover:shadow-md cursor-pointer group active:scale-[0.99]"
          >
            <Plus className="w-4 h-4 text-[#E53935] group-hover:scale-110 transition-transform" />
            <span>Create New Lead</span>
          </button>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
          <div className="px-3 pb-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            {isAdmin ? 'System Console' : 'Rep Workspace'}
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#0F1115] text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`}
              >
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-[#E53935]' : 'text-slate-400'
                  }`}
                />
                <span className="tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Active Authenticated User & Persona Switcher */}
        <div className="p-3 border-t border-slate-100 bg-slate-50/70">
          <div className="text-[10px] uppercase font-bold text-slate-400 px-2 pb-1.5 flex items-center justify-between">
            <span>Logged-in Session</span>
            <span
              className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                isAdmin ? 'text-red-700 bg-red-50' : 'text-slate-700 bg-slate-200/70'
              }`}
            >
              {isAdmin ? 'Admin' : 'Rep'}
            </span>
          </div>

          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="w-full flex items-center justify-between p-2 rounded-xl bg-white border border-slate-200/90 shadow-2xs hover:border-slate-300 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2.5 overflow-hidden text-left">
                <UserAvatar user={activeUser} size="sm" />
                <div className="truncate">
                  <div className="text-xs font-bold text-slate-900 truncate leading-snug">
                    {activeUser.name}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate leading-snug">
                    {activeUser.title}
                  </div>
                </div>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
            </button>

            {/* Persona Switcher Popup */}
            {showUserMenu && (
              <div className="absolute bottom-full left-0 right-0 mb-2 p-2 bg-white rounded-2xl border border-slate-200 shadow-xl space-y-1 z-50">
                <div className="px-2.5 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Switch Session</span>
                  <span className="text-[9px] text-[#E53935] font-bold">RBAC Isolation</span>
                </div>
                {users
                  .filter((u) => u.status === 'ACTIVE')
                  .map((u) => (
                    <button
                      key={u.id}
                      onClick={() => {
                        switchUser(u.id);
                        setShowUserMenu(false);
                      }}
                      className={`w-full flex items-center justify-between p-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                        u.id === activeUser.id
                          ? 'bg-slate-100 font-bold text-slate-900'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <UserAvatar user={u} size="xs" />
                        <div className="truncate">
                          <span className="block truncate text-xs">{u.name}</span>
                          <span className="text-[10px] text-slate-400 block truncate">
                            {u.role === 'ADMIN' ? '👑 Admin' : 'Sales Exec'} · {u.email}
                          </span>
                        </div>
                      </div>
                      {u.id === activeUser.id && (
                        <span className="text-[10px] text-emerald-600 font-bold">Active</span>
                      )}
                    </button>
                  ))}

                <div className="pt-1.5 border-t border-slate-100">
                  <button
                    onClick={() => {
                      logout();
                      setShowUserMenu(false);
                    }}
                    className="w-full flex items-center justify-center gap-1.5 p-2 rounded-xl text-xs font-bold text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Log Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Global Top Header Bar */}
        <header className="h-16 bg-white border-b border-slate-200/90 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20 shadow-[0_1px_4px_rgba(0,0,0,0.01)]">
          {/* Mobile Brand & Menu trigger */}
          <div className="flex items-center gap-3 md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-slate-900"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <SarvopayaLogo size="sm" variant="horizontal" className="h-7 w-auto" />
          </div>

          {/* Left info: Dual Timezone Bar & Global Quick Search */}
          <div className="hidden sm:flex items-center gap-3">
            <button
              onClick={() => setShowGlobalSearch(true)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200/90 bg-slate-50/80 hover:bg-slate-100 text-slate-500 hover:text-slate-800 text-xs transition-colors cursor-pointer"
              title="Search across all leads (⌘K)"
            >
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <span>Search leads, clients, phones...</span>
              <kbd className="px-1.5 py-0.2 text-[9px] font-mono font-bold text-slate-400 bg-white border border-slate-200 rounded">
                ⌘K
              </kbd>
            </button>
            <DualTimeDisplay />
          </div>

          {/* Right actions: Quick Add on mobile, Notifications & Profile */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setShowGlobalSearch(true)}
              className="sm:hidden p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900"
              title="Search"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenAddLead}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0F1115] hover:bg-black text-white text-xs font-bold rounded-xl transition-all shadow-2xs"
            >
              <Plus className="w-3.5 h-3.5 text-[#E53935]" />
              <span className="hidden xs:inline">Add Lead</span>
            </button>

            {/* Notifications Button */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
                title="Notifications"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#E53935]" />
                )}
              </button>

              {/* Notification Drawer */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-slate-200 shadow-2xl p-4 space-y-3 z-50 animate-in fade-in">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <span className="text-xs font-bold text-slate-900">System Notifications</span>
                    <span className="text-[10px] text-slate-400">{unreadCount} unread</span>
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <p className="text-xs text-slate-400 py-3 text-center">No new notifications</p>
                    ) : (
                      notifications.slice(0, 5).map((n) => (
                        <div
                          key={n.id}
                          onClick={() => markNotificationRead(n.id)}
                          className={`p-2.5 rounded-xl text-xs transition-colors cursor-pointer border ${
                            n.read
                              ? 'bg-slate-50 text-slate-500 border-transparent'
                              : 'bg-red-50/50 text-slate-800 border-red-100'
                          }`}
                        >
                          <div className="font-semibold">{n.title}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5">{n.message}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Quick user avatar & logout */}
            <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
              <UserAvatar user={activeUser} size="sm" />
              <div className="hidden lg:block text-left">
                <span className="text-xs font-bold text-slate-900 block leading-tight">{activeUser.name}</span>
                <span className="text-[10px] text-slate-400 block leading-tight">
                  {activeUser.role === 'ADMIN' ? 'Administrator & Owner' : 'Sales Executive'}
                </span>
              </div>
              <button
                onClick={logout}
                className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors ml-1 cursor-pointer"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200 p-4 space-y-2 z-40">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
                    isActive ? 'bg-[#0F1115] text-white' : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Dynamic Page Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
          {children}
        </main>
      </div>

      {/* Global Search Dialog (⌘K) */}
      <GlobalSearchModal
        isOpen={showGlobalSearch}
        onClose={() => setShowGlobalSearch(false)}
        leads={accessibleLeads}
        onSelectLead={(leadId) => {
          if (onSelectLead) {
            onSelectLead(leadId);
          } else {
            onNavigate('leads');
          }
        }}
        onOpenAddLead={onOpenAddLead}
      />
    </div>
  );
};
