import React, { useState } from 'react';
import {
  Clock,
  CheckCircle2,
  Calendar,
  AlertCircle,
  Phone,
  MessageCircle,
  Mail,
  Plus,
} from 'lucide-react';
import { useCRMData } from '../../contexts/CRMDataContext';
import { FollowUp } from '../../types';
import { formatDate } from '../../utils/timezone';

interface FollowUpsViewProps {
  onScheduleFollowUp: () => void;
  onSelectLead: (leadId: string) => void;
}

export const FollowUpsView: React.FC<FollowUpsViewProps> = ({
  onScheduleFollowUp,
  onSelectLead,
}) => {
  const { accessibleFollowUps, completeFollowUp } = useCRMData();

  const [activeTab, setActiveTab] = useState<'today' | 'upcoming' | 'overdue' | 'completed'>('today');
  const [completeNotesModal, setCompleteNotesModal] = useState<FollowUp | null>(null);
  const [outcomeNotes, setOutcomeNotes] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

  const todayList = accessibleFollowUps.filter((f) => f.dueDate === todayStr && f.status === 'PENDING');
  const upcomingList = accessibleFollowUps.filter((f) => f.dueDate > todayStr && f.status === 'PENDING');
  const overdueList = accessibleFollowUps.filter(
    (f) => (f.dueDate < todayStr || f.status === 'OVERDUE') && f.status !== 'COMPLETED'
  );
  const completedList = accessibleFollowUps.filter((f) => f.status === 'COMPLETED');

  const currentList =
    activeTab === 'today'
      ? todayList
      : activeTab === 'upcoming'
      ? upcomingList
      : activeTab === 'overdue'
      ? overdueList
      : completedList;

  const handleFinishCompletion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!completeNotesModal) return;

    completeFollowUp(completeNotesModal.id, outcomeNotes);
    setCompleteNotesModal(null);
    setOutcomeNotes('');
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">Sales Follow-Up Command Center</h2>
          <p className="text-xs text-slate-500">
            Never lose a prospect. Prioritize today&apos;s calls, WhatsApps, and overdue alerts.
          </p>
        </div>

        <button
          onClick={onScheduleFollowUp}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Add Follow-Up</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white px-4 rounded-xl shadow-xs overflow-x-auto">
        <button
          onClick={() => setActiveTab('today')}
          className={`py-3.5 px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
            activeTab === 'today'
              ? 'border-amber-600 text-amber-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span>Today ({todayList.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('upcoming')}
          className={`py-3.5 px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer shrink-0 ${
            activeTab === 'upcoming'
              ? 'border-amber-600 text-amber-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Upcoming 7 Days ({upcomingList.length})
        </button>
        <button
          onClick={() => setActiveTab('overdue')}
          className={`py-3.5 px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer shrink-0 flex items-center gap-1.5 ${
            activeTab === 'overdue'
              ? 'border-red-600 text-red-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <span className="text-red-600">Overdue ({overdueList.length})</span>
        </button>
        <button
          onClick={() => setActiveTab('completed')}
          className={`py-3.5 px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer shrink-0 ${
            activeTab === 'completed'
              ? 'border-emerald-600 text-emerald-800'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Completed ({completedList.length})
        </button>
      </div>

      {/* Follow-up Cards */}
      <div className="space-y-3">
        {currentList.length === 0 ? (
          <div className="p-12 bg-white rounded-2xl border border-slate-200 text-center">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-800">You are all caught up!</p>
            <p className="text-xs text-slate-400 mt-1">No pending follow-ups in this view.</p>
          </div>
        ) : (
          currentList.map((fu) => (
            <div
              key={fu.id}
              className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs hover:border-slate-300 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-[#111215] text-white">
                    {fu.action}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      fu.priority === 'URGENT'
                        ? 'bg-red-100 text-red-800'
                        : fu.priority === 'HIGH'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {fu.priority}
                  </span>
                  <span className="text-xs font-mono font-medium text-slate-500">
                    Due: {formatDate(fu.dueDate)} at {fu.dueTime}
                  </span>
                </div>

                <div
                  onClick={() => onSelectLead(fu.leadId)}
                  className="text-base font-bold text-slate-900 hover:text-[#E53935] cursor-pointer transition-colors"
                >
                  {fu.leadCompany}
                </div>
                <div className="text-xs text-slate-500">
                  Contact: <strong className="text-slate-700">{fu.leadName}</strong>
                </div>

                {fu.notes && (
                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 max-w-2xl">
                    {fu.notes}
                  </p>
                )}

                {fu.completedNotes && (
                  <p className="text-xs text-emerald-800 bg-emerald-50 p-2 rounded-lg border border-emerald-100 max-w-2xl">
                    <strong>Outcome:</strong> {fu.completedNotes}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                {fu.status !== 'COMPLETED' ? (
                  <button
                    onClick={() => {
                      setCompleteNotesModal(fu);
                      setOutcomeNotes('');
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Mark Done</span>
                  </button>
                ) : (
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                    Done
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Complete Outcome Modal */}
      {completeNotesModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-slate-900">Record Follow-up Outcome</h3>
            <p className="text-xs text-slate-500">
              {completeNotesModal.action} with {completeNotesModal.leadCompany}
            </p>

            <form onSubmit={handleFinishCompletion} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  What was the result of this follow-up?
                </label>
                <textarea
                  rows={3}
                  required
                  value={outcomeNotes}
                  onChange={(e) => setOutcomeNotes(e.target.value)}
                  placeholder="Client confirmed interest, requested revised pricing by Thursday..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCompleteNotesModal(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg"
                >
                  Save & Complete
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
