import type { CalendarEvent } from './calendarEvents';
import type { ItemSettings } from './itemSettings';

const filterEventByPatterns = (
  { pattern, pattern_exact }: ItemSettings,
  { content: { summary, description } }: CalendarEvent,
  matchDescription = false
): boolean => {
  if (!pattern) {
    return false;
  }

  const search = pattern.toLowerCase();

  if (pattern_exact ? summary.toLowerCase() === search : summary.toLowerCase().includes(search)) {
    return true;
  }

  return matchDescription && Boolean(description?.toLowerCase().includes(search));
};

export {
  filterEventByPatterns
};
