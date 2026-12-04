/**
 * CalendarService (100% Free, Zero API Key)
 * Generates Google Calendar "Add Event" links and RFC 5545 (.ics) iCalendar downloads
 * for campus announcements and job application deadlines.
 */
function formatUtcCompact(dateInput) {
  const d = dateInput ? new Date(dateInput) : new Date();
  const valid = isNaN(d.getTime()) ? new Date() : d;
  return valid.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

function escapeIcsText(str) {
  return String(str ?? '')
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

class CalendarService {
  constructor() {
    this.provider = { name: 'icalendar-google' };
  }

  getProvider() {
    return this.provider;
  }

  buildGoogleCalendarUrl({ title, details = '', location = 'İstanbul Üniversitesi', startDate, endDate }) {
    const start = formatUtcCompact(startDate);
    const end = endDate
      ? formatUtcCompact(endDate)
      : formatUtcCompact(new Date((startDate ? new Date(startDate).getTime() : Date.now()) + 60 * 60 * 1000));

    const params = new URLSearchParams({
      action: 'TEMPLATE',
      text: String(title || 'İstanbul Üniversitesi Etkinliği'),
      details: String(details || ''),
      location: String(location || ''),
      dates: `${start}/${end}`
    });
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
  }

  buildIcsContent({ uid, title, details = '', location = 'İstanbul Üniversitesi', startDate, endDate }) {
    const dtStamp = formatUtcCompact(new Date());
    const dtStart = formatUtcCompact(startDate);
    const dtEnd = endDate
      ? formatUtcCompact(endDate)
      : formatUtcCompact(new Date((startDate ? new Date(startDate).getTime() : Date.now()) + 60 * 60 * 1000));
    const safeUid = String(uid || `iu-${Date.now()}@mezun.istanbul.edu.tr`);

    return [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Istanbul University//Alumni Tracking System//TR',
      'CALSCALE:GREGORIAN',
      'BEGIN:VEVENT',
      `UID:${safeUid}`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `SUMMARY:${escapeIcsText(title)}`,
      `DESCRIPTION:${escapeIcsText(details)}`,
      `LOCATION:${escapeIcsText(location)}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');
  }
}

const calendarService = new CalendarService();

module.exports = {
  calendarService,
  CalendarService
};
