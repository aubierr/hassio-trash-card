/* eslint-disable @typescript-eslint/naming-convention */
import { filterEventByPatterns } from './filterEventByPatterns';
import { eventsToItems } from './eventsToItems';

import type { CalendarEvent } from './calendarEvents';
import type { ItemSettings } from './itemSettings';

const event = (summary: string, description: string | null = null): CalendarEvent => ({
  date: { start: new Date('2026-01-01T00:00:00'), end: new Date('2026-01-02T00:00:00') },
  isWholeDayEvent: true,
  content: { summary, description, uid: summary } as CalendarEvent['content']
});

const settings = (pattern: string, extra: Partial<ItemSettings> = {}): ItemSettings =>
  ({ type: 'custom', pattern, ...extra }) as ItemSettings;

describe('filterEventByPatterns', (): void => {
  test('matches the summary', async () => {
    expect(filterEventByPatterns(settings('paper'), event('Paper pickup'))).toBe(true);
  });

  test('ignores the description by default', async () => {
    expect(filterEventByPatterns(settings('glass'), event('ReCollect Waste Pickup', 'Pickup types: Garbage, Glass'))).toBe(false);
  });

  test('matches the description when enabled', async () => {
    expect(filterEventByPatterns(settings('glass'), event('ReCollect Waste Pickup', 'Pickup types: Garbage, Glass'), true)).toBe(true);
  });

  test('handles a missing description', async () => {
    expect(filterEventByPatterns(settings('glass'), event('Pickup', null), true)).toBe(false);
  });

  test('pattern_exact still only applies to the summary', async () => {
    expect(filterEventByPatterns(settings('paper', { pattern_exact: true }), event('Paper pickup'))).toBe(false);
    expect(filterEventByPatterns(settings('paper', { pattern_exact: true }), event('Paper'))).toBe(true);
  });

  test('no pattern never matches', async () => {
    expect(filterEventByPatterns({ type: 'others' } as ItemSettings, event('Paper'), true)).toBe(false);
  });
});

describe('eventsToItems with matchDescription', (): void => {
  const pattern = [
    { type: 'waste', pattern: 'garbage', label: 'Garbage' },
    { type: 'recycle', pattern: 'glass', label: 'Glass' },
    { type: 'others', label: 'Other' }
  ] as ItemSettings[];

  test('one event listing several types becomes one item per type', async () => {
    const items = eventsToItems([ event('ReCollect Waste Pickup', 'Pickup types: Garbage, Glass Recycle') ], { pattern, useSummary: false, matchDescription: true });

    expect(items.map(item => item.label)).toEqual([ 'Garbage', 'Glass' ]);
  });

  test('without the option the event falls back to others', async () => {
    const items = eventsToItems([ event('ReCollect Waste Pickup', 'Pickup types: Garbage, Glass Recycle') ], { pattern, useSummary: false });

    expect(items.map(item => item.label)).toEqual([ 'Other' ]);
  });
});
