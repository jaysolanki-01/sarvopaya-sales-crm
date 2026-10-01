export type EmailTriggerType =
  | 'LEAD_ASSIGNED'
  | 'MEETING_APPROACHING'
  | 'LEAD_STATUS_UPDATE'
  | 'MORNING_DAILY_BRIEF';

export interface EmailNotificationItem {
  id: string;
  recipientEmail: string;
  recipientName: string;
  recipientUserId: string;
  subject: string;
  htmlBody: string;
  textBody: string;
  triggerType: EmailTriggerType;
  entityId: string;
  entityName: string;
  scheduledFor?: string;
  status: 'QUEUED' | 'SENT' | 'FAILED';
  sentAt?: string;
  error?: string;
  createdAt: string;
}

export interface CloudFunctionConfig {
  smtpConfigured: boolean;
  senderEmail: string;
  senderName: string;
  cronSchedule: string; // e.g. "every 5 minutes"
  autoAlertOnNewLead: boolean;
  alertMinutesBeforeMeeting: number; // e.g. 15 minutes
  lastExecutedAt?: string;
}
