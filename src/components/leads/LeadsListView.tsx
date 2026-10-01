import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Plus,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  User as UserIcon,
  ExternalLink,
  ChevronDown,
  Building,
  AlertTriangle,
  Download,
  X,
  SlidersHorizontal,
  Flame,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import { useCRMData } from '../../contexts/CRMDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { LeadPriority, PipelineStage, LeadStatus, Lead } from '../../types';
import { formatCurrency, formatDate } from '../../utils/timezone';
import { DualTimeDisplay } from '../common/DualTimeDisplay';
import { QuickLogModal } from '../common/QuickLogModal';

interface LeadsListViewProps {
  onSelectLead: (leadId: string) => void;
  onAddLead: () => void;
}

export const LeadsListView: React.FC<LeadsListViewProps> = ({
  onSelectLead,
  onAddLead,
}) => {
  const { accessibleLeads, deleteLead } = useCRMData();
  const { isAdmin, users } = useAuth();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<string>('ALL');
  const [stageFilter, setStageFilter] = useState<string>('ALL');
  const [employeeFilter, setEmployeeFilter] = useState<string>('ALL');
  const [quickLogLead, setQuickLogLead] = useState<Lead | null>(null);
  const [quickLogChannel, setQuickLogChannel] = useState<'CALL' | 'WHATSAPP' | 'EMAIL' | 'NOTE'>('CALL');

  // Filter Active Count
  const activeFiltersCount =
    (statusFilter !== 'ALL' ? 1 : 0) +
    (priorityFilter !== 'ALL' ? 1 : 0) +
    (stageFilter !== 'ALL' ? 1 : 0) +
    (employeeFilter !== 'ALL' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0);

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('ALL');
    setPriorityFilter('ALL');
    setStageFilter('ALL');
    setEmployeeFilter('ALL');
  };

  // Comprehensive Filtering
  const filtered = useMemo(() => {
    return accessibleLeads.filter((lead) => {
      // 1. Global Search (name, company, phone, email, city, requirement, etc.)
      const q = searchQuery.toLowerCase().trim();
      if (q) {
        const matchName = lead.name?.toLowerCase().includes(q);
        const matchComp = lead.company?.toLowerCase().includes(q);
        const matchPhone = lead.phone?.replace(/\s+/g, '').includes(q.replace(/\s+/g, ''));
        const matchEmail = lead.email?.toLowerCase().includes(q);
        const matchCity = lead.city?.toLowerCase().includes(q);
        const matchState = lead.state?.toLowerCase().includes(q);
        const matchPincode = lead.postalCode?.toLowerCase().includes(q);
        const matchOwner = lead.ownerName?.toLowerCase().includes(q);
        const matchRequirement = lead.requirement?.toLowerCase().includes(q);
        const matchProduct = lead.productServiceRequired?.toLowerCase().includes(q);

        if (
          !matchName &&
          !matchComp &&
          !matchPhone &&
          !matchEmail &&
          !matchCity &&
          !matchState &&
          !matchPincode &&
          !matchOwner &&
          !matchRequirement &&
          !matchProduct
        ) {
          return false;
        }
      }

      // 2. Lead Status Filter
      if (statusFilter !== 'ALL' && lead.status !== statusFilter) {
        return false;
      }

      // 3. Priority Filter
      if (priorityFilter !== 'ALL' && lead.priority !== priorityFilter) {
        return false;
      }

      // 4. Pipeline Stage Filter
      if (stageFilter !== 'ALL' && lead.stage !== stageFilter) {
        return false;
      }

      // 5. Assigned Employee Filter (for Admins or all team views)
      if (employeeFilter !== 'ALL' && lead.ownerId !== employeeFilter) {
        return false;
      }

      return true;
    });
  }, [accessibleLeads, searchQuery, statusFilter, priorityFilter, stageFilter, employeeFilter]);

  // Aggregate Metrics for currently filtered leads
  const filteredPipelineValue = filtered
    .filter((l) => l.stage !== 'WON' && l.stage !== 'LOST')
    .reduce((acc, l) => acc + (l.dealValue || 0), 0);

  const handleExportCSV = () => {
    const headers = [
      'Company',
      'Contact Name',
      'Phone',
      'Email',
      'City',
      'State',
      'Pincode',
      'Country',
      'Status',
      'Priority',
      'Stage',
      'Deal Value',
      'Probability',
      'Assigned Employee',
    ];
    const rows = filtered.map((l) => [
      `"${l.company.replace(/"/g, '""')}"`,
      `"${l.name.replace(/"/g, '""')}"`,
      `"${l.phone}"`,
      `"${l.email}"`,
      `"${l.city}"`,
      `"${l.state || ''}"`,
      `"${l.postalCode || ''}"`,
      `"${l.country}"`,
      `"${l.status}"`,
      `"${l.priority}"`,
      l.stage,
      l.dealValue,
      l.probability,
      `"${l.ownerName}"`,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `sarvopaya_leads_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const priorityBadge = (priority: LeadPriority) => {
    switch (priority) {
      case 'URGENT':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'HIGH':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'MEDIUM':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'LOW':
        return 'bg-slate-100 text-slate-600 border-slate-200';
    }
  };

  return (
    <div className="space-y-4">
      {/* Search & Global Filter Control Console */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs space-y-4">
        {/* Top Header & Fast Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900 tracking-tight">Active Leads Directory</h2>
              {activeFiltersCount > 0 && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#E53935] text-white">
                  {activeFiltersCount} active {activeFiltersCount === 1 ? 'filter' : 'filters'}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Showing <strong>{filtered.length}</strong> of {accessibleLeads.length} leads · Filtered active volume:{' '}
              <strong className="font-mono text-slate-800">{formatCurrency(filteredPipelineValue)}</strong>
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            {activeFiltersCount > 0 && (
              <button
                onClick={resetFilters}
                className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-semibold text-slate-500 hover:text-red-600 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset Filters</span>
              </button>
            )}

            <button
              onClick={handleExportCSV}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-200/90 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={onAddLead}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0F1115] hover:bg-black text-white text-xs font-bold rounded-xl transition-colors shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#E53935]" />
              <span>New Lead</span>
            </button>
          </div>
        </div>

        {/* Global Search Bar */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Global search by company, contact person, phone number, email, city, pincode, product requirement..."
            className="w-full pl-10 pr-9 py-2.5 text-xs sm:text-sm border border-slate-300 rounded-xl outline-none focus:ring-2 focus:ring-[#E53935]/20 focus:border-[#E53935] bg-slate-50/50 focus:bg-white transition-all shadow-2xs"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 p-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Multi-Dimensional Filter Controls Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100 text-xs">
          {/* 1. Filter by Lead Status */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Lead Status
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl bg-white outline-none text-slate-800 font-semibold focus:border-slate-400 cursor-pointer shadow-2xs"
            >
              <option value="ALL">All Statuses</option>
              <option value="New Lead">New Lead</option>
              <option value="Contacted">Contacted</option>
              <option value="Interested">Interested</option>
              <option value="Highly Interested">Highly Interested</option>
              <option value="Waiting for Response">Waiting for Response</option>
              <option value="Meeting Pending">Meeting Pending</option>
              <option value="Meeting Completed">Meeting Completed</option>
              <option value="Proposal Sent">Proposal Sent</option>
              <option value="Price Discussion">Price Discussion</option>
              <option value="Negotiation">Negotiation</option>
              <option value="Decision Pending">Decision Pending</option>
              <option value="Won">Won</option>
              <option value="Lost">Lost</option>
              <option value="On Hold">On Hold</option>
            </select>
          </div>

          {/* 2. Filter by Priority */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Lead Priority
            </label>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl bg-white outline-none text-slate-800 font-semibold focus:border-slate-400 cursor-pointer shadow-2xs"
            >
              <option value="ALL">All Priorities</option>
              <option value="URGENT">🔥 Urgent Priority</option>
              <option value="HIGH">⚡ High Priority</option>
              <option value="MEDIUM">⚖️ Medium Priority</option>
              <option value="LOW">🌱 Low Priority</option>
            </select>
          </div>

          {/* 3. Filter by Pipeline Stage */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Pipeline Stage
            </label>
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value)}
              className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl bg-white outline-none text-slate-800 font-semibold focus:border-slate-400 cursor-pointer shadow-2xs"
            >
              <option value="ALL">All Stages</option>
              <option value="NEW">New</option>
              <option value="CONTACTED">Contacted</option>
              <option value="QUALIFIED">Qualified</option>
              <option value="MEETING_SCHEDULED">Meeting Scheduled</option>
              <option value="PROPOSAL_SENT">Proposal Sent</option>
              <option value="NEGOTIATION">Negotiation</option>
              <option value="WON">Closed Won</option>
              <option value="LOST">Closed Lost</option>
            </select>
          </div>

          {/* 4. Filter by Assigned Employee */}
          <div>
            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Assigned Employee
            </label>
            <select
              value={employeeFilter}
              onChange={(e) => setEmployeeFilter(e.target.value)}
              disabled={!isAdmin && users.length <= 1}
              className="w-full px-2.5 py-2 text-xs border border-slate-200 rounded-xl bg-white outline-none text-slate-800 font-semibold focus:border-slate-400 cursor-pointer shadow-2xs disabled:bg-slate-100 disabled:text-slate-400"
            >
              <option value="ALL">
                {isAdmin ? 'All Team Members' : 'My Assigned Leads'}
              </option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.role === 'ADMIN' ? 'Admin' : 'Rep'})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Desktop Responsive Table */}
      <div className="hidden md:block bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50/80 text-slate-500 font-bold border-b border-slate-200">
            <tr>
              <th className="px-5 py-3.5">Company & Contact</th>
              <th className="px-5 py-3.5">Status & Priority</th>
              <th className="px-5 py-3.5">Location / Timezone</th>
              <th className="px-5 py-3.5">Deal Value</th>
              <th className="px-5 py-3.5">Stage</th>
              <th className="px-5 py-3.5">Assigned Employee</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-14 text-center text-slate-400 space-y-2">
                  <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
                  <p className="font-bold text-slate-700">No leads found matching current criteria.</p>
                  <p className="text-xs text-slate-400">
                    Try adjusting your search keywords, lead status, priority, or employee filter.
                  </p>
                  <button
                    onClick={resetFilters}
                    className="mt-2 px-3 py-1.5 bg-[#0F1115] text-white text-xs font-bold rounded-lg cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>Clear All Filters</span>
                  </button>
                </td>
              </tr>
            ) : (
              filtered.map((lead) => (
                <tr
                  key={lead.id}
                  onClick={() => onSelectLead(lead.id)}
                  className="hover:bg-slate-50/70 cursor-pointer transition-colors"
                >
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-slate-900 hover:text-[#E53935] transition-colors">
                      {lead.company}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {lead.name} · {lead.phone}
                    </div>
                  </td>

                  {/* Status & Priority */}
                  <td className="px-5 py-3.5 space-y-1">
                    <div className="font-semibold text-slate-800 text-[11px] flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E53935]" />
                      <span>{lead.status}</span>
                    </div>
                    <div>
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold border ${priorityBadge(
                          lead.priority
                        )}`}
                      >
                        {lead.priority}
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-3.5">
                    <div className="text-slate-800 font-medium">
                      {lead.city}
                      {lead.state ? `, ${lead.state}` : ''}
                      {lead.postalCode ? ` · PIN ${lead.postalCode}` : ''}
                    </div>
                    <div className="text-[11px] text-slate-400 font-medium">{lead.country}</div>
                    <DualTimeDisplay clientTimezone={lead.timezone} clientCity={lead.city} compact />
                  </td>

                  <td className="px-5 py-3.5">
                    <div className="font-mono font-black text-slate-900">
                      {formatCurrency(lead.dealValue, lead.currency)}
                    </div>
                    <div className="text-[10px] text-emerald-700 font-mono font-bold">
                      {lead.probability}% Win Probability
                    </div>
                  </td>

                  <td className="px-5 py-3.5">
                    <span className="font-semibold text-slate-800">{lead.stage.replace(/_/g, ' ')}</span>
                  </td>

                  {/* Assigned Employee */}
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <UserIcon className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-bold text-slate-800">{lead.ownerName}</span>
                    </div>
                    <span className="text-[10px] text-slate-400 block pl-5">Lead Owner</span>
                  </td>

                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setQuickLogChannel('NOTE');
                          setQuickLogLead(lead);
                        }}
                        className="px-2.5 py-1 text-[11px] font-bold text-slate-800 bg-slate-100 hover:bg-[#0F1115] hover:text-white rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                        title="Quick Log Call/WhatsApp"
                      >
                        <FileText className="w-3 h-3 text-[#E53935]" />
                        <span>Log</span>
                      </button>
                      <a
                        href={`tel:${lead.phone}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setQuickLogChannel('CALL');
                          setQuickLogLead(lead);
                        }}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                        title="Direct Call & Log"
                      >
                        <Phone className="w-3.5 h-3.5" />
                      </a>
                      <a
                        href={`https://wa.me/${lead.phone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => {
                          e.stopPropagation();
                          setQuickLogChannel('WHATSAPP');
                          setQuickLogLead(lead);
                        }}
                        className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 transition-colors"
                        title="WhatsApp Chat & Log"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile Card Layout */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {filtered.length === 0 ? (
          <div className="p-6 bg-white rounded-xl border border-slate-200 text-center text-slate-400 space-y-2">
            <p className="font-bold text-slate-700">No leads found matching filter criteria.</p>
            <button
              onClick={resetFilters}
              className="px-3 py-1.5 bg-[#0F1115] text-white text-xs font-bold rounded-lg"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          filtered.map((lead) => (
            <div
              key={lead.id}
              onClick={() => onSelectLead(lead.id)}
              className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2 cursor-pointer hover:border-slate-300 transition-colors"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-bold text-slate-900">{lead.company}</h4>
                  <p className="text-xs text-slate-500">{lead.name}</p>
                </div>
                <span className="font-mono font-black text-xs text-slate-900">
                  {formatCurrency(lead.dealValue, lead.currency)}
                </span>
              </div>

              <div className="flex items-center gap-2 text-xs">
                <span className="font-medium text-slate-700">{lead.status}</span>
                <span className="text-slate-300">•</span>
                <span
                  className={`px-1.5 py-0.2 rounded text-[10px] font-bold border ${priorityBadge(
                    lead.priority
                  )}`}
                >
                  {lead.priority}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 text-slate-600">
                <span className="font-medium">{lead.stage.replace(/_/g, ' ')}</span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setQuickLogLead(lead);
                    }}
                    className="px-2 py-0.5 text-[10px] font-bold bg-[#0F1115] text-white rounded flex items-center gap-1"
                  >
                    <FileText className="w-2.5 h-2.5 text-[#E53935]" />
                    <span>Log</span>
                  </button>
                  <span className="text-slate-500">Rep: {lead.ownerName}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Quick Log Modal Triggered from Table */}
      {quickLogLead && (
        <QuickLogModal
          lead={quickLogLead}
          isOpen={!!quickLogLead}
          defaultChannel={quickLogChannel}
          onClose={() => setQuickLogLead(null)}
        />
      )}
    </div>
  );
};
