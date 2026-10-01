import React from 'react';
import {
  Calendar,
  Clock,
  TrendingUp,
  CheckCircle2,
  AlertCircle,
  Plus,
  ArrowRight,
  Video,
} from 'lucide-react';
import { useCRMData } from '../../contexts/CRMDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { formatCurrency, formatDate } from '../../utils/timezone';
import { AllClientsMap } from '../dashboard/AllClientsMap';

interface EmployeeDashboardProps {
  onSelectLead: (leadId: string) => void;
  onAddLead: () => void;
  onScheduleFollowUp: () => void;
  onScheduleMeeting: () => void;
  onOpenPipeline: () => void;
}

export const EmployeeDashboard: React.FC<EmployeeDashboardProps> = ({
  onSelectLead,
  onAddLead,
  onScheduleFollowUp,
  onScheduleMeeting,
  onOpenPipeline,
}) => {
  const { currentUser } = useAuth();
  const { accessibleLeads, accessibleFollowUps, accessibleMeetings, completeFollowUp } = useCRMData();

  const userName = currentUser?.name ? currentUser.name.split(' ')[0] : 'Sales Executive';
  const todayStr = new Date().toISOString().split('T')[0];

  // My KPIs
  const myActiveLeads = accessibleLeads.filter((l) => l.stage !== 'WON' && l.stage !== 'LOST');
  const myPipelineValue = myActiveLeads.reduce((acc, l) => acc + (l.dealValue || 0), 0);
  const myWonLeads = accessibleLeads.filter((l) => l.stage === 'WON');
  const myWonRevenue = myWonLeads.reduce((acc, l) => acc + (l.dealValue || 0), 0);

  // Today's Workload
  const todayFollowUps = accessibleFollowUps.filter((f) => f.dueDate === todayStr && f.status === 'PENDING');
  const overdueFollowUps = accessibleFollowUps.filter(
    (f) => f.dueDate < todayStr && f.status !== 'COMPLETED'
  );
  const todayMeetings = accessibleMeetings.filter((m) => m.date === todayStr);

  return (
    <div className="space-y-6">
      {/* Personalized Greeting Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-[#E53935]">
            Private Sales Workspace · Isolated Access
          </span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-0.5">
            Good Morning, {userName} 👋
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Welcome to your dedicated dashboard. You have exclusive access to your assigned customer opportunities.
          </p>
        </div>

        {/* Rapid Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={onAddLead}
            className="px-4 py-2 bg-[#111215] hover:bg-black text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 text-[#E53935]" />
            <span>Add Lead</span>
          </button>
          <button
            onClick={onScheduleFollowUp}
            className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            <Clock className="w-4 h-4" />
            <span>Follow-up</span>
          </button>
          <button
            onClick={onScheduleMeeting}
            className="px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
          >
            <Calendar className="w-4 h-4" />
            <span>Meeting</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">My Active Pipeline</span>
          <div className="text-xl font-mono font-black text-slate-900">
            {formatCurrency(myPipelineValue)}
          </div>
          <div className="text-[11px] text-slate-500">{myActiveLeads.length} active opportunities</div>
        </div>

        <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-2xl shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">My Won Revenue</span>
          <div className="text-xl font-mono font-black text-emerald-900">
            {formatCurrency(myWonRevenue)}
          </div>
          <div className="text-[11px] text-emerald-700">{myWonLeads.length} deals closed won</div>
        </div>

        <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-2xl shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900">Follow-ups Today</span>
          <div className="text-xl font-mono font-black text-amber-950">
            {todayFollowUps.length}
          </div>
          <div className="text-[11px] text-amber-800">Calls & messages due today</div>
        </div>

        <div className="p-4 bg-red-50/70 border border-red-200 rounded-2xl shadow-xs space-y-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-red-900">Overdue Follow-ups</span>
          <div className="text-xl font-mono font-black text-red-950">
            {overdueFollowUps.length}
          </div>
          <div className="text-[11px] text-red-700">Immediate action needed</div>
        </div>
      </div>

      {/* Main Focus: Today's Action Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Today's Follow-ups */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-bold text-slate-900">Today&apos;s Follow-Up Calls & Tasks</h3>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-900">
              {todayFollowUps.length} due
            </span>
          </div>

          <div className="space-y-2">
            {todayFollowUps.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                🎉 No pending follow-ups due today! You are all caught up.
              </p>
            ) : (
              todayFollowUps.map((fu) => (
                <div
                  key={fu.id}
                  onClick={() => onSelectLead(fu.leadId)}
                  className="p-3 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200/80 transition-colors cursor-pointer flex items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 text-[10px] font-bold bg-[#111215] text-white rounded">
                        {fu.action}
                      </span>
                      <span className="text-xs font-bold text-slate-900">{fu.leadCompany}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-1">{fu.notes || fu.leadName}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="font-mono text-xs font-bold text-amber-800">
                      {fu.dueTime}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        completeFollowUp(fu.id, 'Completed via dashboard 1-click action');
                      }}
                      className="p-1.5 rounded-lg border border-slate-200 bg-white hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 transition-colors text-slate-500 cursor-pointer"
                      title="Mark follow-up done"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Today's Scheduled Meetings */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-violet-600" />
              <h3 className="text-sm font-bold text-slate-900">Today&apos;s Scheduled Meetings</h3>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-100 text-violet-900">
              {todayMeetings.length} calls
            </span>
          </div>

          <div className="space-y-2">
            {todayMeetings.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">
                No meetings on the calendar today. Good time for prospecting!
              </p>
            ) : (
              todayMeetings.map((m) => (
                <div
                  key={m.id}
                  onClick={() => onSelectLead(m.leadId)}
                  className="p-3 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200/80 transition-colors cursor-pointer flex items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="text-xs font-bold text-slate-900">{m.title}</div>
                    <div className="text-[11px] text-slate-500">{m.leadCompany}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <div className="font-mono text-xs font-bold text-violet-700">
                      {m.time}
                    </div>
                    {m.googleMeetUrl && (
                      <a
                        href={m.googleMeetUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="p-1.5 rounded-lg border border-violet-200 bg-violet-50 hover:bg-violet-100 text-violet-700 transition-colors"
                        title="Join Google Meet Call"
                      >
                        <Video className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick Pipeline Teaser */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex items-center justify-between">
        <div>
          <h3 className="text-sm font-bold text-slate-900">My Sales Pipeline Status</h3>
          <p className="text-xs text-slate-500">
            You currently have <strong>{myActiveLeads.length} active prospects</strong> worth{' '}
            <strong>{formatCurrency(myPipelineValue)}</strong>.
          </p>
        </div>

        <button
          onClick={onOpenPipeline}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition-all cursor-pointer"
        >
          <span>Open My Pipeline</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Employee Client Locations Map */}
      <AllClientsMap
        leads={accessibleLeads}
        onSelectLead={onSelectLead}
        height="380px"
      />
    </div>
  );
};
