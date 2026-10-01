import React, { useState } from 'react';
import {
  Users,
  TrendingUp,
  Clock,
  Calendar,
  AlertCircle,
  Filter,
  DollarSign,
  ArrowUpRight,
  UserCheck,
  CheckCircle2,
  PieChart as PieChartIcon,
  BarChart3,
  Layers,
  ArrowRight,
  Mail,
  Sparkles,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
  LineChart,
  Line,
} from 'recharts';
import { useCRMData } from '../../contexts/CRMDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { formatCurrency, formatDate } from '../../utils/timezone';
import { PipelineStage } from '../../types';
import { AllClientsMap } from '../dashboard/AllClientsMap';
import { CommandCenterDateExportBar, DateFilterPreset } from '../dashboard/CommandCenterDateExportBar';
import { RecentActivityFeed } from '../dashboard/RecentActivityFeed';
import { MorningBriefModal } from '../common/MorningBriefModal';

interface AdminDashboardProps {
  onSelectLead: (leadId: string) => void;
  onOpenPipeline: () => void;
  onOpenTeam: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  onSelectLead,
  onOpenPipeline,
  onOpenTeam,
}) => {
  const { leads, followUps, meetings, activities, adminLeadFilter, setAdminLeadFilter } = useCRMData();
  const { users } = useAuth();

  const [activeChartMetric, setActiveChartMetric] = useState<'pipeline' | 'conversion' | 'combined'>('combined');
  const [dateFilterPreset, setDateFilterPreset] = useState<DateFilterPreset>('ALL_TIME');
  const [dateStart, setDateStart] = useState<string>('');
  const [dateEnd, setDateEnd] = useState<string>('');
  const [showMorningBriefModal, setShowMorningBriefModal] = useState(false);

  const handleDateRangeChange = (preset: DateFilterPreset, start: string, end: string) => {
    setDateFilterPreset(preset);
    setDateStart(start);
    setDateEnd(end);
  };

  // Filter leads based on Admin selected rep or "ALL" or "MY_LEADS" AND Date range
  const filteredLeads = leads.filter((l) => {
    // Rep Filter
    if (adminLeadFilter === 'MY_LEADS' && l.ownerId !== 'user-admin') {
      return false;
    }
    if (adminLeadFilter !== 'ALL' && adminLeadFilter !== 'MY_LEADS' && l.ownerId !== adminLeadFilter) {
      return false;
    }

    // Date Range Filter
    if (dateFilterPreset !== 'ALL_TIME' && dateStart && dateEnd) {
      const leadDate = (l.createdAt || '').slice(0, 10);
      if (leadDate < dateStart || leadDate > dateEnd) {
        return false;
      }
    }

    return true;
  });

  // KPI Calculations
  const totalLeads = filteredLeads.length;
  const wonLeads = filteredLeads.filter((l) => l.stage === 'WON');
  const lostLeads = filteredLeads.filter((l) => l.stage === 'LOST');
  const activeOpportunities = filteredLeads.filter((l) => l.stage !== 'WON' && l.stage !== 'LOST');

  const totalPipelineValue = activeOpportunities.reduce((acc, l) => acc + (l.dealValue || 0), 0);
  const weightedPipelineValue = activeOpportunities.reduce((acc, l) => acc + (l.expectedRevenue || 0), 0);
  const totalWonRevenue = wonLeads.reduce((acc, l) => acc + (l.dealValue || 0), 0);
  const totalLostRevenue = lostLeads.reduce((acc, l) => acc + (l.dealValue || 0), 0);

  const conversionRate =
    totalLeads > 0 ? Math.round((wonLeads.length / (wonLeads.length + lostLeads.length || 1)) * 100) : 0;
  const avgDealValue = totalLeads > 0 ? Math.round(totalPipelineValue / (activeOpportunities.length || 1)) : 0;

  const todayStr = new Date().toISOString().split('T')[0];
  const followUpsDueToday = followUps.filter((f) => f.dueDate === todayStr && f.status === 'PENDING').length;
  const overdueFollowUps = followUps.filter((f) => f.dueDate < todayStr && f.status !== 'COMPLETED').length;
  const upcomingMeetingsCount = meetings.filter((m) => m.date >= todayStr && m.status === 'Scheduled').length;

  const funnelStages: { stage: PipelineStage; label: string }[] = [
    { stage: 'NEW', label: 'New Lead' },
    { stage: 'CONTACTED', label: 'Contacted' },
    { stage: 'QUALIFIED', label: 'Qualified' },
    { stage: 'MEETING_SCHEDULED', label: 'Meeting Scheduled' },
    { stage: 'PROPOSAL_SENT', label: 'Proposal Sent' },
    { stage: 'NEGOTIATION', label: 'In Negotiation' },
    { stage: 'WON', label: 'Closed Won' },
  ];

  // ==========================================
  // RECHARTS DATA PREPARATION BY EMPLOYEE
  // ==========================================
  const employeePerformanceData = users.map((user) => {
    const userLeads = leads.filter((l) => {
      if (l.ownerId !== user.id) return false;
      if (dateFilterPreset !== 'ALL_TIME' && dateStart && dateEnd) {
        const leadDate = (l.createdAt || '').slice(0, 10);
        if (leadDate < dateStart || leadDate > dateEnd) return false;
      }
      return true;
    });
    const userWonLeads = userLeads.filter((l) => l.stage === 'WON');
    const userLostLeads = userLeads.filter((l) => l.stage === 'LOST');
    const userActiveLeads = userLeads.filter((l) => l.stage !== 'WON' && l.stage !== 'LOST');

    const pipelineValue = userActiveLeads.reduce((acc, l) => acc + (l.dealValue || 0), 0);
    const wonRevenue = userWonLeads.reduce((acc, l) => acc + (l.dealValue || 0), 0);
    const decidedDeals = userWonLeads.length + userLostLeads.length;

    // Conversion rate: won / (won + lost) * 100
    const winRate = decidedDeals > 0 ? Math.round((userWonLeads.length / decidedDeals) * 100) : 0;

    // Pipeline value in Lakhs / Thousands for clean charts
    const pipelineInLakhs = Math.round((pipelineValue / 100000) * 10) / 10;
    const wonInLakhs = Math.round((wonRevenue / 100000) * 10) / 10;

    return {
      id: user.id,
      name: user.name.replace(' (Admin)', ''),
      role: user.role === 'ADMIN' ? 'Admin' : 'Sales Rep',
      totalLeads: userLeads.length,
      activeDeals: userActiveLeads.length,
      wonDeals: userWonLeads.length,
      lostDeals: userLostLeads.length,
      pipelineValue,
      pipelineInLakhs,
      wonRevenue,
      wonInLakhs,
      winRate,
    };
  });

  // Custom Recharts Tooltip for high visual fidelity
  const CustomPerformanceTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-[#0F1115] text-white p-3.5 rounded-xl border border-slate-700 shadow-xl text-xs space-y-1.5 min-w-[200px]">
          <div className="flex items-center justify-between border-b border-slate-700 pb-1">
            <span className="font-bold text-sm text-white">{label}</span>
            <span className="text-[10px] text-slate-400 font-mono">({data.role})</span>
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <span className="text-slate-400">Active Pipeline:</span>
            <span className="font-mono font-bold text-amber-400">{formatCurrency(data.pipelineValue)}</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-slate-400">Closed Won:</span>
            <span className="font-mono font-bold text-emerald-400">{formatCurrency(data.wonRevenue)}</span>
          </div>

          <div className="flex items-center justify-between border-t border-slate-800 pt-1">
            <span className="text-slate-400">Win Rate:</span>
            <span className="font-mono font-black text-[#E53935]">{data.winRate}%</span>
          </div>

          <div className="text-[10px] text-slate-400 text-right pt-0.5">
            {data.wonDeals} Won · {data.lostDeals} Lost · {data.activeDeals} Active
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Executive Command Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200/90 shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-black text-slate-900 tracking-tight">Executive Sales Command Center</h1>
            <span className="w-2 h-2 rounded-full bg-emerald-500" title="Live Telemetry" />
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Real-time pipeline analytics, revenue attribution & team performance overview.
          </p>
        </div>

        {/* Global Admin Perspective Segmented Control & Morning Brief CTA */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <button
            onClick={() => setShowMorningBriefModal(true)}
            className="px-3.5 py-1.5 bg-[#0F1115] hover:bg-black text-white text-xs font-bold rounded-xl transition-all shadow-2xs flex items-center gap-1.5 cursor-pointer border border-slate-700"
            title="Automated Morning Email Brief"
          >
            <Mail className="w-3.5 h-3.5 text-[#E53935]" />
            <span>Morning Brief Email</span>
          </button>

          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl border border-slate-200/80">
            <button
              onClick={() => setAdminLeadFilter('ALL')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                adminLeadFilter === 'ALL'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Company Data
            </button>

            <button
              onClick={() => setAdminLeadFilter('MY_LEADS')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                adminLeadFilter === 'MY_LEADS'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              My Personal Leads
            </button>

            <select
              value={adminLeadFilter.startsWith('user-') && adminLeadFilter !== 'MY_LEADS' ? adminLeadFilter : ''}
              onChange={(e) => {
                if (e.target.value) setAdminLeadFilter(e.target.value);
              }}
              className="text-xs font-semibold px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-slate-700 outline-none"
            >
              <option value="">By Sales Rep...</option>
              {users
                .filter((u) => u.id !== 'user-admin')
                .map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
            </select>
          </div>
        </div>
      </div>

      {/* Date Range Selector & Data Export Tool */}
      <CommandCenterDateExportBar
        leads={filteredLeads}
        onDateRangeChange={handleDateRangeChange}
        filteredCount={filteredLeads.length}
        totalCount={leads.length}
      />

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Pipeline */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Active Pipeline</span>
          <div className="text-2xl font-mono font-black text-slate-900 tracking-tight">
            {formatCurrency(totalPipelineValue)}
          </div>
          <div className="text-xs text-slate-500 pt-0.5">
            Weighted: <strong className="font-mono text-emerald-700">{formatCurrency(weightedPipelineValue)}</strong>
          </div>
        </div>

        {/* Won Revenue */}
        <div className="p-5 bg-white rounded-2xl border border-emerald-200/90 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">Closed Won Revenue</span>
          <div className="text-2xl font-mono font-black text-emerald-900 tracking-tight">
            {formatCurrency(totalWonRevenue)}
          </div>
          <div className="text-xs text-emerald-700 pt-0.5">
            {wonLeads.length} deals closed won
          </div>
        </div>

        {/* Active Deals */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Active Deals</span>
          <div className="text-2xl font-mono font-black text-slate-900 tracking-tight">
            {activeOpportunities.length}
          </div>
          <div className="text-xs text-slate-500 pt-0.5">
            Avg size: <strong className="font-mono">{formatCurrency(avgDealValue)}</strong>
          </div>
        </div>

        {/* Conversion Rate */}
        <div className="p-5 bg-white rounded-2xl border border-slate-200/90 shadow-2xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Win Rate</span>
          <div className="text-2xl font-mono font-black text-[#E53935] tracking-tight">
            {conversionRate}%
          </div>
          <div className="text-xs text-slate-500 pt-0.5">
            Lost: <span className="font-mono text-slate-600">{formatCurrency(totalLostRevenue)}</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* CREATIVE GOOGLE MAPS ALL-CLIENTS GEOGRAPHIC COMMAND CENTER */}
      {/* ========================================================================= */}
      <AllClientsMap
        leads={filteredLeads}
        onSelectLead={onSelectLead}
        height="440px"
      />

      {/* ========================================================================= */}
      {/* RECHARTS VISUALIZATION: SALES PIPELINE & CONVERSION RATE BY EMPLOYEE */}
      {/* ========================================================================= */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#E53935]" />
              <h3 className="text-sm font-bold text-slate-900 tracking-tight">
                Sales Pipeline Value & Lead Conversion Rate by Employee
              </h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Comparative visualization of active deal volume (in ₹ Lakhs) and win rates achieved across the sales roster.
            </p>
          </div>

          {/* Metric Selector Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl self-start sm:self-auto text-xs">
            <button
              onClick={() => setActiveChartMetric('combined')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeChartMetric === 'combined'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Combined View
            </button>
            <button
              onClick={() => setActiveChartMetric('pipeline')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeChartMetric === 'pipeline'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Pipeline Value (₹)
            </button>
            <button
              onClick={() => setActiveChartMetric('conversion')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                activeChartMetric === 'conversion'
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Win Rate (%)
            </button>
          </div>
        </div>

        {/* Visual Chart Canvas */}
        <div className="h-80 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            {activeChartMetric === 'combined' ? (
              <BarChart
                data={employeePerformanceData}
                margin={{ top: 20, right: 30, left: 10, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  orientation="left"
                  tick={{ fill: '#475569', fontSize: 11, fontFamily: 'monospace' }}
                  axisLine={false}
                  tickLine={false}
                  unit="L"
                  label={{
                    value: 'Pipeline Value (₹ Lakhs)',
                    angle: -90,
                    position: 'insideLeft',
                    fill: '#64748B',
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fill: '#E53935', fontSize: 11, fontFamily: 'monospace', fontWeight: 700 }}
                  axisLine={false}
                  tickLine={false}
                  label={{
                    value: 'Win Conversion (%)',
                    angle: 90,
                    position: 'insideRight',
                    fill: '#E53935',
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                />
                <Tooltip content={<CustomPerformanceTooltip />} />
                <Legend
                  verticalAlign="top"
                  align="right"
                  iconType="circle"
                  wrapperStyle={{ paddingBottom: '12px', fontSize: '11px', fontWeight: '600' }}
                />
                <Bar
                  yAxisId="left"
                  dataKey="pipelineInLakhs"
                  name="Active Pipeline (₹ Lakhs)"
                  fill="#0F1115"
                  radius={[6, 6, 0, 0]}
                  barSize={32}
                />
                <Bar
                  yAxisId="left"
                  dataKey="wonInLakhs"
                  name="Closed Won (₹ Lakhs)"
                  fill="#10B981"
                  radius={[6, 6, 0, 0]}
                  barSize={32}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="winRate"
                  name="Lead Conversion Rate (%)"
                  stroke="#E53935"
                  strokeWidth={3}
                  dot={{ r: 5, fill: '#E53935', stroke: '#FFFFFF', strokeWidth: 2 }}
                />
              </BarChart>
            ) : activeChartMetric === 'pipeline' ? (
              <BarChart
                data={employeePerformanceData}
                margin={{ top: 20, right: 30, left: 10, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#475569', fontSize: 11, fontFamily: 'monospace' }}
                  axisLine={false}
                  tickLine={false}
                  unit="L"
                  label={{
                    value: 'Pipeline (₹ Lakhs)',
                    angle: -90,
                    position: 'insideLeft',
                    fill: '#64748B',
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                />
                <Tooltip content={<CustomPerformanceTooltip />} />
                <Legend
                  verticalAlign="top"
                  align="right"
                  iconType="circle"
                  wrapperStyle={{ paddingBottom: '12px', fontSize: '11px', fontWeight: '600' }}
                />
                <Bar
                  dataKey="pipelineInLakhs"
                  name="Active Pipeline (₹ Lakhs)"
                  fill="#0F1115"
                  radius={[6, 6, 0, 0]}
                  barSize={40}
                />
                <Bar
                  dataKey="wonInLakhs"
                  name="Closed Won (₹ Lakhs)"
                  fill="#10B981"
                  radius={[6, 6, 0, 0]}
                  barSize={40}
                />
              </BarChart>
            ) : (
              <BarChart
                data={employeePerformanceData}
                margin={{ top: 20, right: 30, left: 10, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#475569', fontSize: 12, fontWeight: 600 }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 100]}
                  unit="%"
                  tick={{ fill: '#475569', fontSize: 11, fontFamily: 'monospace' }}
                  axisLine={false}
                  tickLine={false}
                  label={{
                    value: 'Conversion Rate (%)',
                    angle: -90,
                    position: 'insideLeft',
                    fill: '#64748B',
                    fontSize: 11,
                    fontWeight: 600,
                  }}
                />
                <Tooltip content={<CustomPerformanceTooltip />} />
                <Legend
                  verticalAlign="top"
                  align="right"
                  iconType="circle"
                  wrapperStyle={{ paddingBottom: '12px', fontSize: '11px', fontWeight: '600' }}
                />
                <Bar
                  dataKey="winRate"
                  name="Lead Conversion Win Rate (%)"
                  fill="#E53935"
                  radius={[6, 6, 0, 0]}
                  barSize={44}
                >
                  {employeePerformanceData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.winRate >= 70 ? '#10B981' : entry.winRate >= 40 ? '#F59E0B' : '#E53935'}
                    />
                  ))}
                </Bar>
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>

        {/* Employee Performance Matrix Table */}
        <div className="pt-2 border-t border-slate-100 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                <th className="pb-2.5">Sales Representative</th>
                <th className="pb-2.5">Role</th>
                <th className="pb-2.5">Active Deals</th>
                <th className="pb-2.5">Pipeline Value</th>
                <th className="pb-2.5">Closed Won</th>
                <th className="pb-2.5 text-right">Conversion Win Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {employeePerformanceData.map((rep) => (
                <tr key={rep.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2.5 font-bold text-slate-900">{rep.name}</td>
                  <td className="py-2.5">
                    <span
                      className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        rep.role === 'Admin' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {rep.role}
                    </span>
                  </td>
                  <td className="py-2.5 font-mono text-slate-700">{rep.activeDeals} deals</td>
                  <td className="py-2.5 font-mono font-bold text-slate-900">
                    {formatCurrency(rep.pipelineValue)}
                  </td>
                  <td className="py-2.5 font-mono font-bold text-emerald-700">
                    {formatCurrency(rep.wonRevenue)} ({rep.wonDeals} won)
                  </td>
                  <td className="py-2.5 text-right">
                    <span
                      className={`font-mono font-black ${
                        rep.winRate >= 70
                          ? 'text-emerald-700'
                          : rep.winRate >= 40
                          ? 'text-amber-700'
                          : 'text-red-700'
                      }`}
                    >
                      {rep.winRate}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Operational Attention Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 bg-white border border-slate-200/90 rounded-2xl shadow-2xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">Follow-ups Due Today</span>
            <div className="text-2xl font-black text-slate-900 font-mono">{followUpsDueToday}</div>
            <p className="text-xs text-slate-500">Scheduled for today&apos;s outreach</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-white border border-slate-200/90 rounded-2xl shadow-2xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-red-700">Overdue Follow-ups</span>
            <div className="text-2xl font-black text-red-700 font-mono">{overdueFollowUps}</div>
            <p className="text-xs text-slate-500">Requires executive check-in</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>

        <div className="p-5 bg-white border border-slate-200/90 rounded-2xl shadow-2xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-violet-700">Meetings on Calendar</span>
            <div className="text-2xl font-black text-slate-900 font-mono">{upcomingMeetingsCount}</div>
            <p className="text-xs text-slate-500">Google Meet demos & calls</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Sales Funnel Breakdown */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">Sales Conversion Funnel</h3>
            <p className="text-xs text-slate-500">Volume and weighted progression from discovery to closed won</p>
          </div>
          <button
            onClick={onOpenPipeline}
            className="text-xs font-bold text-[#E53935] hover:underline cursor-pointer"
          >
            Open Kanban Board →
          </button>
        </div>

        <div className="space-y-3 pt-2">
          {funnelStages.map((stg) => {
            const stageLeads = filteredLeads.filter((l) => l.stage === stg.stage);
            const count = stageLeads.length;
            const value = stageLeads.reduce((acc, l) => acc + (l.dealValue || 0), 0);
            const percentage = totalLeads > 0 ? Math.round((count / totalLeads) * 100) : 0;

            return (
              <div key={stg.stage} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">{stg.label}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono font-bold text-slate-700">{formatCurrency(value)}</span>
                    <span className="text-slate-400 font-mono w-14 text-right">
                      {count} ({percentage}%)
                    </span>
                  </div>
                </div>
                <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#0F1115] rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(percentage, count > 0 ? 5 : 0)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Real-time Recent Activity Feed */}
      <RecentActivityFeed
        activities={activities}
        leads={leads}
        onSelectLead={onSelectLead}
        maxItems={15}
        title="Command Center Live Activity Stream"
      />

      {/* Automated Morning Daily Brief Modal */}
      <MorningBriefModal
        isOpen={showMorningBriefModal}
        onClose={() => setShowMorningBriefModal(false)}
      />
    </div>
  );
};
