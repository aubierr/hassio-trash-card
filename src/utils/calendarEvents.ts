interface RawCalendarEvent {
  start: {
    date: string;
  } | {
    dateTime: string;
  };
  end: {
    date: string;
  } | {
    dateTime: string;
  };
  summary: string;
  description: string | null;
  location: string | null;
  uid: string;
  recurrence_id: string | null;
  rrule: string | null;
}

interface CalendarEvent {
  date: {
    start: Date;
    end: Date;
  };
  isWholeDayEvent: boolean;
  content: Omit<RawCalendarEvent, 'start' | 'end'>;
}

export type {
  CalendarEvent,
  RawCalendarEvent
};
