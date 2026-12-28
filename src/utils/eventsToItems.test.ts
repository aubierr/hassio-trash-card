import { eventsToItems } from './eventsToItems';

import type { CalendarEvent } from './calendarEvents';

const event = (summary: string): CalendarEvent => ({
  date: { start: new Date('2026-01-01T00:00:00'), end: new Date('2026-01-02T00:00:00') },
  isWholeDayEvent: true,
  content: { summary, description: null, uid: summary } as CalendarEvent['content']
});

describe('eventsToItems', (): void => {
  test('uses the others pattern for events matching no pattern', async () => {
    const items = eventsToItems([ event('Bulky waste') ], {
      pattern: [
        { type: 'paper', pattern: 'paper', icon: 'mdi:newspaper', color: 'blue' },
        { type: 'others', icon: 'mdi:help', color: 'red' }
      ],
      useSummary: false
    });

    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ type: 'others', icon: 'mdi:help', color: 'red', label: 'Bulky waste' });
  });

  test('falls back to a default others look when no others pattern is configured', async () => {
    const items = eventsToItems([ event('Bulky waste') ], {
      pattern: [ { type: 'paper', pattern: 'paper', icon: 'mdi:newspaper', color: 'blue' } ],
      useSummary: false
    });

    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ type: 'others', icon: 'mdi:dump-truck', color: 'purple', label: 'Bulky waste' });
  });

  test('works without any pattern', async () => {
    const items = eventsToItems([ event('Paper') ], { pattern: [], useSummary: false });

    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ type: 'others', label: 'Paper' });
  });
});
