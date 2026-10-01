import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Video,
  CheckCircle2,
  XCircle,
  ExternalLink,
  MessageSquare,
  Plus,
} from 'lucide-react';
import { useCRMData } from '../../contexts/CRMDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { Meeting } from '../../types';
import { formatDate, getCurrentTimeInZone } from '../../utils/timezone';
import { DualTimeDisplay } from '../common/DualTimeDisplay';
import { createGoogleCalendarUrl, downloadIcsFile } from '../../utils/googleCalendar';

interface MeetingsViewProps {
  onScheduleMeeting: () => void;
  onSelectLead: (leadId: string) => void;
}

export const MeetingsView: React.FC<MeetingsViewProps> = ({
  onScheduleMeeting,
  onSelectLead,
}) => {
  const { accessibleMeetings, updateMeetingDebrief } = useCRMData();
  const { isAdmin } = useAuth();

  const [activeTab, setActiveTab] = useState<'today' | 'upcoming' | 'past'>('today');

  // Debrief state
  const [selectedMeetingForDebrief, setSelectedMeetingForDebrief] = useState<Meeting | null>(null);
  const [summary, setSummary] = useState('');
  const [clientInterest, setClientInterest] = useState<'Low' | 'Medium' | 'High' | 'Very High'>('High');
  const [nextStep, setNextStep] = useState('');
  const [objections, setObjections] = useState('');

  const todayStr = new Date().toISOString().split('T')[0];

  const todayMeetings = accessibleMeetings.filter((m) => m.date === todayStr);
  const upcomingMeetings = accessibleMeetings.filter((m) => m.date > todayStr);
  const pastMeetings = accessibleMeetings.filter((m) => m.date < todayStr || m.status === 'Completed');

  const currentList =
    activeTab === 'today'
      ? todayMeetings
      : activeTab === 'upcoming'
      ? upcomingMeetings
      : pastMeetings;

  const handleOpenDebrief = (meeting: Meeting) => {
    setSelectedMeetingForDebrief(meeting);
    setSummary(meeting.summary || '');
    setClientInterest(meeting.clientInterest || 'High');
    setNextStep(meeting.nextStep || '');
    setObjections(meeting.objections || '');
  };

  const handleSaveDebrief = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMeetingForDebrief) return;

    updateMeetingDebrief(selectedMeetingForDebrief.id, {
      summary,
      clientInterest,
      nextStep,
      objections,
      status: 'Completed',
    });

    setSelectedMeetingForDebrief(null);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">Client Meetings & Demos</h2>
          <p className="text-xs text-slate-500">
            Integrated with Google Calendar, Google Meet & Dual-Timezone scheduling
          </p>
        </div>

        <button
          onClick={onScheduleMeeting}
          className="inline-flex items-center gap-1.5 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>+ Schedule Meeting</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white px-4 rounded-xl shadow-xs">
        <button
          onClick={() => setActiveTab('today')}
          className={`py-3.5 px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'today'
              ? 'border-violet-600 text-violet-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Today&apos;s Meetings ({todayMeetings.length})
        </button>
        <button
          onClick={() => setActiveTab('upcoming')}
          className={`py-3.5 px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'upcoming'
              ? 'border-violet-600 text-violet-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Upcoming ({upcomingMeetings.length})
        </button>
        <button
          onClick={() => setActiveTab('past')}
          className={`py-3.5 px-4 text-xs font-bold border-b-2 transition-colors cursor-pointer ${
            activeTab === 'past'
              ? 'border-violet-600 text-violet-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Completed / Past ({pastMeetings.length})
        </button>
      </div>

      {/* Meeting Cards List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {currentList.length === 0 ? (
          <div className="col-span-2 p-12 bg-white rounded-2xl border border-slate-200 text-center">
            <Calendar className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-sm font-bold text-slate-700">No meetings in this section</p>
            <p className="text-xs text-slate-400 mt-1">You are all caught up on scheduled syncs.</p>
          </div>
        ) : (
          currentList.map((m) => (
            <div
              key={m.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-3 hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                      m.status === 'Completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-violet-100 text-violet-800'
                    }`}
                  >
                    {m.meetingType} • {m.status}
                  </span>

                  <DualTimeDisplay clientTimezone={m.clientTimezone} compact />
                </div>

                <h3
                  onClick={() => onSelectLead(m.leadId)}
                  className="text-base font-bold text-slate-900 hover:text-[#E53935] cursor-pointer transition-colors"
                >
                  {m.title}
                </h3>

                <div className="text-xs text-slate-500 font-medium">
                  Client: <strong className="text-slate-800">{m.leadCompany}</strong> ({m.leadName})
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 font-mono">
                  <Clock className="w-4 h-4 text-violet-600 shrink-0" />
                  <span>
                    {formatDate(m.date)} at {m.time} ({m.durationMinutes} mins)
                  </span>
                </div>

                {m.googleMeetUrl && (
                  <div className="pt-1 flex flex-wrap items-center gap-2">
                    <a
                      href={m.googleMeetUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-xs font-bold transition-colors"
                    >
                      <Video className="w-4 h-4 text-emerald-600" />
                      <span>Join via Google Meet</span>
                      <ExternalLink className="w-3 h-3 text-emerald-600" />
                    </a>

                    <a
                      href={createGoogleCalendarUrl({
                        title: m.title,
                        startDate: m.date,
                        startTime: m.time,
                        durationMinutes: m.durationMinutes || 45,
                        location: m.googleMeetUrl || m.location || 'Google Meet',
                        description: `Client: ${m.leadCompany}\nHost: ${m.userName || 'Sales Rep'}\nGoogle Meet Room: ${m.googleMeetUrl || 'N/A'}`,
                        attendees: m.attendees || (m.leadEmail ? [m.leadEmail] : []),
                      })}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-violet-50 hover:bg-violet-100 text-violet-800 rounded-lg text-xs font-semibold transition-colors border border-violet-200"
                      title="Sync directly to your personal Google Calendar account"
                    >
                      <Calendar className="w-3.5 h-3.5 text-violet-600" />
                      <span>Add to Google Calendar</span>
                      <ExternalLink className="w-3 h-3 text-violet-500" />
                    </a>

                    <button
                      type="button"
                      onClick={() =>
                        downloadIcsFile({
                          title: m.title,
                          startDate: m.date,
                          startTime: m.time,
                          durationMinutes: m.durationMinutes || 45,
                          location: m.googleMeetUrl || m.location || 'Google Meet',
                          description: `Client: ${m.leadCompany}\nHost: ${m.userName || 'Sales Rep'}\nGoogle Meet Room: ${m.googleMeetUrl || 'N/A'}`,
                          attendees: m.attendees || (m.leadEmail ? [m.leadEmail] : []),
                        }, `meeting-${m.leadCompany.toLowerCase().replace(/[^a-z0-9]/g, '-')}`)
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-medium transition-colors"
                      title="Download .ics file for Outlook, Apple Calendar, or Google Calendar import"
                    >
                      <span>.ICS</span>
                    </button>
                  </div>
                )}

                {/* Debrief notes if already present */}
                {m.summary && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                    <div className="font-bold text-slate-700 flex items-center justify-between">
                      <span>Post-Meeting Outcome:</span>
                      <span className="text-emerald-700 font-bold">{m.clientInterest} Interest</span>
                    </div>
                    <p className="text-slate-600">{m.summary}</p>
                    {m.nextStep && (
                      <div className="text-slate-500 text-[11px] pt-1">
                        <strong>Next Step:</strong> {m.nextStep}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">Rep: {m.userName}</span>

                {m.status !== 'Completed' ? (
                  <button
                    onClick={() => handleOpenDebrief(m)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-violet-700 bg-violet-50 hover:bg-violet-100 rounded-lg transition-colors cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-violet-600" />
                    <span>How did the meeting go? (Debrief)</span>
                  </button>
                ) : (
                  <button
                    onClick={() => handleOpenDebrief(m)}
                    className="text-xs text-slate-500 hover:text-slate-800 font-semibold cursor-pointer"
                  >
                    Edit Debrief
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Post-Meeting Debrief Modal */}
      {selectedMeetingForDebrief && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">Post-Meeting Debrief</h3>
                <p className="text-xs text-slate-500">
                  {selectedMeetingForDebrief.title} • {selectedMeetingForDebrief.leadCompany}
                </p>
              </div>
            </div>

            <form onSubmit={handleSaveDebrief} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Client Interest Level
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(['Low', 'Medium', 'High', 'Very High'] as const).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setClientInterest(lvl)}
                      className={`py-2 text-xs font-bold rounded-lg border transition-colors cursor-pointer ${
                        clientInterest === lvl
                          ? 'bg-[#111215] text-white border-black'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Meeting Summary & Key Discussion Points
                </label>
                <textarea
                  rows={3}
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="What was pitched? What did the client respond? Budget feedback?"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Client Objections / Concerns (If any)
                </label>
                <input
                  type="text"
                  value={objections}
                  onChange={(e) => setObjections(e.target.value)}
                  placeholder="e.g. Price too high, deployment timeline too long, competitor comparison..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Next Action Committed
                </label>
                <input
                  type="text"
                  required
                  value={nextStep}
                  onChange={(e) => setNextStep(e.target.value)}
                  placeholder="e.g. Send revised quotation by Friday 2 PM"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setSelectedMeetingForDebrief(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm"
                >
                  Save Debrief & Mark Completed
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
