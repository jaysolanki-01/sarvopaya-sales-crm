import React, { useState } from 'react';
import {
  Plus,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  ChevronRight,
  TrendingUp,
  User,
} from 'lucide-react';
import { Lead, PipelineStage } from '../../types';
import { useCRMData } from '../../contexts/CRMDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { formatCurrency, formatDate } from '../../utils/timezone';
import { DualTimeDisplay } from '../common/DualTimeDisplay';

interface PipelineKanbanProps {
  onSelectLead: (leadId: string) => void;
  onAddLead: () => void;
}

const STAGES: { key: PipelineStage; label: string; accentColor: string }[] = [
  { key: 'NEW', label: 'New', accentColor: 'border-slate-300' },
  { key: 'CONTACTED', label: 'Contacted', accentColor: 'border-blue-500' },
  { key: 'QUALIFIED', label: 'Qualified', accentColor: 'border-indigo-500' },
  { key: 'MEETING_SCHEDULED', label: 'Meeting Scheduled', accentColor: 'border-violet-500' },
  { key: 'PROPOSAL_SENT', label: 'Proposal Sent', accentColor: 'border-amber-500' },
  { key: 'NEGOTIATION', label: 'Negotiation', accentColor: 'border-emerald-500' },
  { key: 'WON', label: 'Closed Won', accentColor: 'border-emerald-600' },
  { key: 'LOST', label: 'Closed Lost', accentColor: 'border-red-500' },
];

export const PipelineKanban: React.FC<PipelineKanbanProps> = ({
  onSelectLead,
  onAddLead,
}) => {
  const { accessibleLeads, updateLeadStage } = useCRMData();
  const { isAdmin } = useAuth();

  const [draggedLeadId, setDraggedLeadId] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.setData('leadId', id);
    setDraggedLeadId(id);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, stage: PipelineStage) => {
    e.preventDefault();
    const leadId = e.dataTransfer.getData('leadId') || draggedLeadId;
    if (leadId) {
      updateLeadStage(leadId, stage);
    }
    setDraggedLeadId(null);
  };

  const getStageStats = (stage: PipelineStage) => {
    const stageLeads = accessibleLeads.filter((l) => l.stage === stage);
    const totalValue = stageLeads.reduce((acc, l) => acc + (l.dealValue || 0), 0);
    return { count: stageLeads.length, totalValue, leads: stageLeads };
  };

  return (
    <div className="space-y-4">
      {/* Top Banner with Quick Add */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200/90 shadow-2xs">
        <div>
          <h2 className="text-base font-bold text-slate-900 tracking-tight">Interactive Sales Pipeline</h2>
          <p className="text-xs text-slate-500">
            Drag cards between stages. Instant state persistence with audit trail recording.
          </p>
        </div>

        <button
          onClick={onAddLead}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0F1115] hover:bg-black text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 text-[#E53935]" />
          <span>Add New Lead</span>
        </button>
      </div>

      {/* Kanban Horizontal Scroll Container */}
      <div className="flex gap-3.5 overflow-x-auto pb-6 pt-1 scrollbar-thin">
        {STAGES.map((col) => {
          const { count, totalValue, leads: stageLeads } = getStageStats(col.key);

          return (
            <div
              key={col.key}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, col.key)}
              className="w-72 shrink-0 flex flex-col bg-slate-100/60 rounded-2xl border border-slate-200/80 max-h-[calc(100vh-210px)]"
            >
              {/* Column Header */}
              <div className={`p-3.5 border-t-3 ${col.accentColor} bg-white rounded-t-2xl border-b border-slate-200/80`}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-900 tracking-tight">{col.label}</span>
                  <span className="text-[11px] font-mono font-bold text-slate-500">
                    {count}
                  </span>
                </div>
                <div className="mt-1 font-mono font-bold text-xs text-slate-800">
                  {formatCurrency(totalValue)}
                </div>
              </div>

              {/* Cards List */}
              <div className="flex-1 overflow-y-auto p-2.5 space-y-2.5">
                {stageLeads.length === 0 ? (
                  <div className="h-24 border border-dashed border-slate-200 rounded-xl flex items-center justify-center text-xs text-slate-400">
                    Drop lead here
                  </div>
                ) : (
                  stageLeads.map((lead) => (
                    <div
                      key={lead.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, lead.id)}
                      onClick={() => onSelectLead(lead.id)}
                      className="p-3.5 bg-white rounded-xl border border-slate-200 hover:border-slate-300 shadow-2xs hover:shadow-xs transition-all cursor-grab active:cursor-grabbing space-y-2.5 group"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[10px] font-bold text-slate-500 tracking-wide">
                          {lead.source}
                        </span>
                        <span
                          className={`text-[10px] font-bold ${
                            lead.priority === 'URGENT'
                              ? 'text-red-700'
                              : lead.priority === 'HIGH'
                              ? 'text-amber-700'
                              : 'text-slate-500'
                          }`}
                        >
                          {lead.priority}
                        </span>
                      </div>

                      <div>
                        <div className="text-xs font-bold text-slate-900 group-hover:text-[#E53935] transition-colors line-clamp-1">
                          {lead.company}
                        </div>
                        <div className="text-[11px] text-slate-500 line-clamp-1">{lead.name}</div>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                        <div className="font-mono font-black text-xs text-slate-900">
                          {formatCurrency(lead.dealValue, lead.currency)}
                        </div>
                        <div className="text-[11px] font-mono text-emerald-700 font-bold">
                          {lead.probability}%
                        </div>
                      </div>

                      {/* Rep tag if admin */}
                      {isAdmin && (
                        <div className="text-[10px] text-slate-400 flex items-center gap-1">
                          <User className="w-3 h-3 text-slate-400" />
                          <span>{lead.ownerName}</span>
                        </div>
                      )}

                      {/* Next follow-up text */}
                      {lead.nextFollowUpDate && (
                        <div className="text-[10px] text-slate-600 flex items-center gap-1.5 pt-0.5">
                          <Clock className="w-3 h-3 text-amber-600 shrink-0" />
                          <span className="truncate">
                            {lead.nextAction} · {formatDate(lead.nextFollowUpDate)}
                          </span>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
