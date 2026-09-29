'use client';

import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { CRMDataProvider, useCRMData } from './contexts/CRMDataContext';
import { AppShell } from './components/layout/AppShell';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { EmployeeDashboard } from './components/employee/EmployeeDashboard';
import { LeadsListView } from './components/leads/LeadsListView';
import { LeadDetailsView } from './components/leads/LeadDetailsView';
import { PipelineKanban } from './components/pipeline/PipelineKanban';
import { MeetingsView } from './components/meetings/MeetingsView';
import { FollowUpsView } from './components/followups/FollowUpsView';
import { TeamManagementView } from './components/admin/TeamManagementView';
import { AuditLogsView } from './components/admin/AuditLogsView';
import { IntegrationsSettingsView } from './components/admin/IntegrationsSettingsView';
import { AddLeadModal } from './components/leads/AddLeadModal';
import { ScheduleMeetingModal } from './components/meetings/ScheduleMeetingModal';
import { ScheduleFollowUpModal } from './components/followups/ScheduleFollowUpModal';
import { LoginScreen } from './components/auth/LoginScreen';

const CRMAppContent: React.FC = () => {
  const { currentUser, isAdmin, isAuthenticated } = useAuth();
  const { accessibleLeads } = useCRMData();

  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [selectedLeadId, setSelectedLeadId] = useState<string | null>(null);

  // If not logged in, render the login credentials screen
  if (!isAuthenticated || !currentUser) {
    return <LoginScreen />;
  }

  // Global Modals
  const [showAddLeadModal, setShowAddLeadModal] = useState(false);
  const [showScheduleMeetingModal, setShowScheduleMeetingModal] = useState(false);
  const [showScheduleFollowUpModal, setShowScheduleFollowUpModal] = useState(false);

  // When clicking a lead to drill down
  const handleSelectLead = (leadId: string) => {
    setSelectedLeadId(leadId);
  };

  const handleBackToLeads = () => {
    setSelectedLeadId(null);
  };

  const handleLeadCreated = (newLeadId: string) => {
    setSelectedLeadId(newLeadId);
  };

  // Find a fallback lead for standalone meeting/followup modal triggers
  const defaultLead = accessibleLeads[0];

  return (
    <AppShell
      currentView={currentView}
      onNavigate={(view) => {
        setCurrentView(view);
        setSelectedLeadId(null);
      }}
      onOpenAddLead={() => setShowAddLeadModal(true)}
      onSelectLead={handleSelectLead}
    >
      {/* If a Lead is opened, render the Lead Detail Workspace */}
      {selectedLeadId ? (
        <LeadDetailsView leadId={selectedLeadId} onBack={handleBackToLeads} />
      ) : (
        <>
          {currentView === 'dashboard' && (
            isAdmin ? (
              <AdminDashboard
                onSelectLead={handleSelectLead}
                onOpenPipeline={() => setCurrentView('pipeline')}
                onOpenTeam={() => setCurrentView('team')}
              />
            ) : (
              <EmployeeDashboard
                onSelectLead={handleSelectLead}
                onAddLead={() => setShowAddLeadModal(true)}
                onScheduleFollowUp={() => setShowScheduleFollowUpModal(true)}
                onScheduleMeeting={() => setShowScheduleMeetingModal(true)}
                onOpenPipeline={() => setCurrentView('pipeline')}
              />
            )
          )}

          {currentView === 'leads' && (
            <LeadsListView
              onSelectLead={handleSelectLead}
              onAddLead={() => setShowAddLeadModal(true)}
            />
          )}

          {currentView === 'pipeline' && (
            <PipelineKanban
              onSelectLead={handleSelectLead}
              onAddLead={() => setShowAddLeadModal(true)}
            />
          )}

          {currentView === 'meetings' && (
            <MeetingsView
              onScheduleMeeting={() => setShowScheduleMeetingModal(true)}
              onSelectLead={handleSelectLead}
            />
          )}

          {currentView === 'followups' && (
            <FollowUpsView
              onScheduleFollowUp={() => setShowScheduleFollowUpModal(true)}
              onSelectLead={handleSelectLead}
            />
          )}

          {currentView === 'team' && <TeamManagementView />}

          {currentView === 'integrations' && <IntegrationsSettingsView />}

          {currentView === 'audit' && <AuditLogsView />}
        </>
      )}

      {/* Global Add Lead Modal */}
      <AddLeadModal
        isOpen={showAddLeadModal}
        onClose={() => setShowAddLeadModal(false)}
        onLeadCreated={handleLeadCreated}
      />

      {/* Standalone Meeting Modal */}
      {defaultLead && (
        <ScheduleMeetingModal
          lead={defaultLead}
          isOpen={showScheduleMeetingModal}
          onClose={() => setShowScheduleMeetingModal(false)}
        />
      )}

      {/* Standalone Follow-up Modal */}
      {defaultLead && (
        <ScheduleFollowUpModal
          lead={defaultLead}
          isOpen={showScheduleFollowUpModal}
          onClose={() => setShowScheduleFollowUpModal(false)}
        />
      )}
    </AppShell>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <CRMDataProvider>
        <CRMAppContent />
      </CRMDataProvider>
    </AuthProvider>
  );
}
