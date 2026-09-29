import { Meeting } from '../types';

/**
 * Google Calendar & Google Meet Helper
 * Formats Google Calendar web link with prefilled title, details, location, and Google Meet parameters.
 */
export function createGoogleCalendarUrl(meeting: {
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  durationMinutes: number;
  details?: string;
  location?: string;
  attendees?: string[];
}): string {
  try {
    // Parse start datetime
    const [year, month, day] = meeting.date.split('-').map(Number);
    const [hours, minutes] = meeting.time.split(':').map(Number);
    const startDate = new Date(Date.UTC(year, month - 1, day, hours, minutes));
    const endDate = new Date(startDate.getTime() + meeting.durationMinutes * 60 * 1000);

    const formatGDate = (d: Date) =>
      d.toISOString().replace(/-|:|\.\d\d\d/g, '');

    const datesParam = `${formatGDate(startDate)}/${formatGDate(endDate)}`;

    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: meeting.title,
      dates: datesParam,
      details: meeting.details || 'Scheduled via Sarvopaya Sales CRM',
      location: meeting.location || 'Google Meet',
    });

    if (meeting.attendees && meeting.attendees.length > 0) {
      params.append('add', meeting.attendees.join(','));
    }

    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  } catch {
    return 'https://calendar.google.com/calendar/r';
  }
}
