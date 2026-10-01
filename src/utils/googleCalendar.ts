/**
 * Utility functions for Google Calendar integration:
 * 1. Generates 1-click Google Calendar add link (web link, zero login friction)
 * 2. Generates standard .ics calendar invite file download (works with Apple Calendar, Outlook, Google Calendar)
 */

export interface CalendarEventData {
  title: string;
  description?: string;
  location?: string;
  startDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  durationMinutes: number;
  timezone?: string;
  attendees?: string[];
}

/**
 * Convert Date and Time strings into ISO/Google Calendar format: YYYYMMDDTHHmmssZ
 */
export function formatCalendarDateTime(dateStr: string, timeStr: string, addMinutes: number = 0): { start: string; end: string } {
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hours, minutes] = timeStr.split(':').map(Number);

  // Construct start date in local/specified time
  const startDate = new Date(year, (month || 1) - 1, day, hours || 0, minutes || 0);
  const endDate = new Date(startDate.getTime() + (addMinutes || 30) * 60 * 1000);

  const formatToGCalStr = (d: Date): string => {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
  };

  return {
    start: formatToGCalStr(startDate),
    end: formatToGCalStr(endDate),
  };
}

/**
 * Creates a direct 1-click Google Calendar Web URL.
 * Automatically opens Google Calendar prefilled with Title, Time, Meet link, and Guest attendee.
 */
export function createGoogleCalendarUrl(event: CalendarEventData): string {
  const { start, end } = formatCalendarDateTime(event.startDate, event.startTime, event.durationMinutes);
  
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.title,
    dates: `${start}/${end}`,
    details: event.description || '',
    location: event.location || 'Google Meet',
  });

  if (event.attendees && event.attendees.length > 0) {
    params.set('add', event.attendees.join(','));
  }

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Downloads a universal iCalendar (.ics) file so users can import the meeting
 * directly into Google Calendar, Outlook, or Apple Calendar.
 */
export function downloadIcsFile(event: CalendarEventData, filename?: string) {
  const { start, end } = formatCalendarDateTime(event.startDate, event.startTime, event.durationMinutes);
  
  const icsContent = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Sarvopaya CRM//Sales Meeting//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:REQUEST',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@sarvopaya.com`,
    `DTSTAMP:${start}`,
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${event.title.replace(/\n/g, '\\n')}`,
    `DESCRIPTION:${(event.description || '').replace(/\n/g, '\\n')}`,
    `LOCATION:${(event.location || '').replace(/\n/g, '\\n')}`,
    'STATUS:CONFIRMED',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `${filename || 'meeting'}.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
