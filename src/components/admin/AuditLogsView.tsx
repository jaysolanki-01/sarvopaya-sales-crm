import React from 'react';
import { ShieldCheck, History, User, Clock, AlertTriangle } from 'lucide-react';
import { useCRMData } from '../../contexts/CRMDataContext';
import { formatDate } from '../../utils/timezone';

export const AuditLogsView: React.FC = () => {
  const { auditLogs } = useCRMData();

  return (
    <div className="space-y-4">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-[#E53935]" />
          <h2 className="text-lg font-bold text-slate-900 tracking-tight">System Compliance & Audit Ledger</h2>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">
          Immutable historical trail of all pricing concessions, deal value edits, reassignments, and stage changes.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs text-xs">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">Timestamp</th>
              <th className="px-4 py-3">Action Performed</th>
              <th className="px-4 py-3">Entity / Lead Company</th>
              <th className="px-4 py-3">Previous State</th>
              <th className="px-4 py-3">New State</th>
              <th className="px-4 py-3">Modified By</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 font-mono">
            {auditLogs.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-400 font-sans">
                  No audit logs recorded yet.
                </td>
              </tr>
            ) : (
              auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50 font-sans">
                  <td className="px-4 py-3 text-slate-500 font-mono text-[11px]">
                    {formatDate(log.createdAt)} {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-900">
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 text-[11px]">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-800">{log.entityName}</td>
                  <td className="px-4 py-3 text-red-600 font-mono line-through">{log.oldValue}</td>
                  <td className="px-4 py-3 text-emerald-700 font-mono font-bold">{log.newValue}</td>
                  <td className="px-4 py-3 text-slate-700 font-medium">{log.userName}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
