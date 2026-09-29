/**
 * Firebase Cloud Functions Service: Email Notification Queue & Simulation
 * 
 * Provides automated Cloud Function triggers:
 * 1. onLeadAssigned (Firestore trigger on /leads/{leadId} onWrite/onCreate):
 *    - Automatically sends rich corporate notification email to the assigned employee's official email address.
 * 2. checkApproachingMeetings (Scheduled Cron Function every 5 minutes):
 *    - Scans for meetings scheduled within the next 15-30 minutes and dispatches approaching meeting alerts.
 */

import { EmailNotificationItem, EmailTriggerType } from '../types/emailNotifications';
import { User, Lead, Meeting } from '../types';
import { formatCurrency, formatDate } from '../utils/timezone';

const STORAGE_KEY = 'sarvopaya_cloud_function_mail_queue';

export class EmailNotificationService {
  /**
   * Retrieves current email queue (stored in Firestore / Local Cache)
   */
  static getQueue(): EmailNotificationItem[] {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    try {
      return JSON.parse(saved);
    } catch {
      return [];
    }
  }

  /**
   * Save items to mail queue
   */
  static saveQueue(items: EmailNotificationItem[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  /**
   * Cloud Function Trigger: onLeadAssigned
   * Triggered when a new lead is assigned or ownership is transferred to an employee.
   */
  static triggerLeadAssignedAlert(
    lead: Lead,
    assignedUser: User,
    assignedByUserName: string = 'Jay (Admin)'
  ): EmailNotificationItem {
    const subject = `🎯 [New Lead Assigned] ${lead.company} - ${formatCurrency(lead.dealValue, lead.currency)}`;

    const textBody = `
Hello ${assignedUser.name},

A new sales opportunity has been assigned to you on Sarvopaya CRM by ${assignedByUserName}.

Lead Overview:
- Company: ${lead.company}
- Contact Person: ${lead.name}
- Phone: ${lead.phone}
- Official Email: ${lead.email}
- Location: ${lead.city}, ${lead.country} (Client Timezone: ${lead.timezone})
- Estimated Deal Value: ${formatCurrency(lead.dealValue, lead.currency)}
- Priority: ${lead.priority}
- Stage: ${lead.stage.replace(/_/g, ' ')}
- Requirement: ${lead.requirement || 'N/A'}

Action Required:
Please review this opportunity, verify client timezone, and initiate primary contact within 15 minutes.
    `.trim();

    const htmlBody = `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
  <div style="background: #0F1115; padding: 20px 24px; border-bottom: 3px solid #E53935;">
    <div style="display: flex; align-items: center; justify-content: space-between;">
      <span style="color: #ffffff; font-weight: 900; font-size: 18px; letter-spacing: 0.05em;">SARVOPAYA</span>
      <span style="color: #ffffff; font-size: 11px; background: rgba(229, 57, 53, 0.2); border: 1px solid #E53935; padding: 3px 8px; border-radius: 6px; font-weight: bold;">NEW LEAD ALERT</span>
    </div>
  </div>

  <div style="padding: 24px; color: #1e293b;">
    <h2 style="margin: 0 0 8px; font-size: 18px; color: #0f172a;">New Sales Lead Assigned To You</h2>
    <p style="margin: 0 0 16px; font-size: 13px; color: #64748b;">
      Assigned by <strong>${assignedByUserName}</strong> to <strong>${assignedUser.name}</strong> (${assignedUser.email}).
    </p>

    <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px; margin-bottom: 20px;">
      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <tr>
          <td style="padding: 6px 0; color: #64748b; width: 140px; font-weight: 600;">Target Company:</td>
          <td style="padding: 6px 0; color: #0f172a; font-weight: bold;">${lead.company}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Contact Name:</td>
          <td style="padding: 6px 0; color: #0f172a;">${lead.name}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Phone / WhatsApp:</td>
          <td style="padding: 6px 0; color: #0f172a;"><a href="tel:${lead.phone}" style="color: #0284c7; text-decoration: none;">${lead.phone}</a></td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Contact Email:</td>
          <td style="padding: 6px 0; color: #0f172a;"><a href="mailto:${lead.email}" style="color: #0284c7; text-decoration: none;">${lead.email}</a></td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Opportunity Value:</td>
          <td style="padding: 6px 0; color: #166534; font-weight: 800; font-family: monospace;">${formatCurrency(lead.dealValue, lead.currency)}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Location & Timezone:</td>
          <td style="padding: 6px 0; color: #0f172a;">${lead.city}, ${lead.country} (${lead.timezone})</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #64748b; font-weight: 600;">Lead Priority:</td>
          <td style="padding: 6px 0; color: #991b1b; font-weight: bold;">${lead.priority}</td>
        </tr>
      </table>
    </div>

    <div style="text-align: center; margin-top: 24px;">
      <a href="https://sarvopaya.com/leads/${lead.id}" style="display: inline-block; background: #0F1115; color: #ffffff; text-decoration: none; padding: 10px 20px; border-radius: 8px; font-weight: bold; font-size: 13px;">
        Open Lead in Sarvopaya Workspace &rarr;
      </a>
    </div>
  </div>

  <div style="background: #f1f5f9; padding: 12px 24px; font-size: 11px; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0;">
    Automated notification dispatched via Firebase Cloud Functions · Sarvopaya Sales OS
  </div>
</div>
    `.trim();

    const queueItem: EmailNotificationItem = {
      id: `email-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      recipientEmail: assignedUser.email,
      recipientName: assignedUser.name,
      recipientUserId: assignedUser.id,
      subject,
      htmlBody,
      textBody,
      triggerType: 'LEAD_ASSIGNED',
      entityId: lead.id,
      entityName: lead.company,
      status: 'SENT', // Dispatched immediately via Cloud Function
      sentAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    const currentQueue = this.getQueue();
    this.saveQueue([queueItem, ...currentQueue]);
    return queueItem;
  }

  /**
   * Cloud Function Scheduled Trigger: checkApproachingMeetings
   * Scans upcoming meetings and sends an approaching alert to the employee.
   */
  static triggerApproachingMeetingAlert(
    meeting: Meeting,
    user: User,
    minutesRemaining: number = 15
  ): EmailNotificationItem {
    const subject = `⏰ [Upcoming Meeting in ${minutesRemaining}m] ${meeting.title} with ${meeting.leadCompany}`;

    const textBody = `
Hello ${user.name},

Reminder: You have a client meeting scheduled in ${minutesRemaining} minutes.

Meeting Details:
- Title: ${meeting.title}
- Company: ${meeting.leadCompany}
- Contact Person: ${meeting.leadContact}
- Time: Today at ${meeting.startTime} (Duration until ${meeting.endTime})
- Platform: ${meeting.meetingType}
- Meeting Link: ${meeting.meetLink || 'Direct client dial: ' + meeting.leadPhone}

Preparation Checklist:
1. Verify audio and camera equipment
2. Review past interaction notes and current deal stage
3. Have product presentation/demo ready
    `.trim();

    const htmlBody = `
<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
  <div style="background: #0F1115; padding: 20px 24px; border-bottom: 3px solid #E53935;">
    <div style="display: flex; align-items: center; justify-content: space-between;">
      <span style="color: #ffffff; font-weight: 900; font-size: 18px; letter-spacing: 0.05em;">SARVOPAYA</span>
      <span style="color: #ffffff; font-size: 11px; background: rgba(245, 158, 11, 0.2); border: 1px solid #f59e0b; padding: 3px 8px; border-radius: 6px; font-weight: bold; color: #fbbf24;">MEETING IN ${minutesRemaining} MIN</span>
    </div>
  </div>

  <div style="padding: 24px; color: #1e293b;">
    <h2 style="margin: 0 0 8px; font-size: 18px; color: #0f172a;">Approaching Client Meeting Alert</h2>
    <p style="margin: 0 0 16px; font-size: 13px; color: #64748b;">
      Dear <strong>${user.name}</strong>, your client demonstration session commences shortly.
    </p>

    <div style="background: #fffbeb; border: 1px solid #fef3c7; border-radius: 8px; padding: 16px; margin-bottom: 20px;">
      <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
        <tr>
          <td style="padding: 6px 0; color: #92400e; width: 130px; font-weight: 600;">Meeting Title:</td>
          <td style="padding: 6px 0; color: #451a03; font-weight: bold;">${meeting.title}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #92400e; font-weight: 600;">Client Company:</td>
          <td style="padding: 6px 0; color: #451a03; font-weight: bold;">${meeting.leadCompany}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #92400e; font-weight: 600;">Client Contact:</td>
          <td style="padding: 6px 0; color: #451a03;">${meeting.leadContact} (${meeting.leadPhone})</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #92400e; font-weight: 600;">Scheduled Time:</td>
          <td style="padding: 6px 0; color: #b45309; font-weight: bold; font-family: monospace;">${meeting.startTime} - ${meeting.endTime}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #92400e; font-weight: 600;">Meeting Mode:</td>
          <td style="padding: 6px 0; color: #451a03;">${meeting.meetingType}</td>
        </tr>
        ${
          meeting.meetLink
            ? `
        <tr>
          <td style="padding: 6px 0; color: #92400e; font-weight: 600;">Google Meet:</td>
          <td style="padding: 6px 0;"><a href="${meeting.meetLink}" style="color: #0284c7; font-weight: bold; text-decoration: underline;">Join Video Conference</a></td>
        </tr>`
            : ''
        }
      </table>
    </div>

    <div style="text-align: center; margin-top: 24px;">
      <a href="${meeting.meetLink || '#'}" style="display: inline-block; background: #E53935; color: #ffffff; text-decoration: none; padding: 10px 24px; border-radius: 8px; font-weight: bold; font-size: 13px;">
        Join Meeting Room Now &rarr;
      </a>
    </div>
  </div>

  <div style="background: #f1f5f9; padding: 12px 24px; font-size: 11px; color: #94a3b8; text-align: center; border-top: 1px solid #e2e8f0;">
    Automated cron alert dispatched via Firebase Cloud Functions · Sarvopaya Sales OS
  </div>
</div>
    `.trim();

    const queueItem: EmailNotificationItem = {
      id: `email-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      recipientEmail: user.email,
      recipientName: user.name,
      recipientUserId: user.id,
      subject,
      htmlBody,
      textBody,
      triggerType: 'MEETING_APPROACHING',
      entityId: meeting.id,
      entityName: meeting.title,
      status: 'SENT',
      sentAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    const currentQueue = this.getQueue();
    this.saveQueue([queueItem, ...currentQueue]);
    return queueItem;
  }
}
