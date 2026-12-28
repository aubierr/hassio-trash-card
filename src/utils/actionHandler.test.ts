import { ActionHandler, hasAnyAction } from './actionHandler';

import type { ActionsConfig } from './actionHandler';

const setup = (config: ActionsConfig) => {
  const element = new EventTarget() as HTMLElement;
  const fired: string[] = [];

  element.addEventListener('hass-action', (ev: Event) => {
    fired.push((ev as CustomEvent<{ action: string }>).detail.action);
  });

  const handler = new ActionHandler(element, () => config);

  handler.connect();

  const press = (holdFor = 0) => {
    element.dispatchEvent(new Event('pointerdown'));
    jest.advanceTimersByTime(holdFor);
    element.dispatchEvent(new Event('pointerup'));
  };

  return { element, fired, handler, press };
};

describe('ActionHandler', (): void => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('fires a tap', async () => {
    const { fired, press } = setup({ tap_action: { action: 'more-info' } });

    press();

    expect(fired).toEqual([ 'tap' ]);
  });

  test('fires nothing without actions', async () => {
    const { fired, press } = setup({ tap_action: { action: 'none' } });

    press();
    jest.runAllTimers();

    expect(fired).toEqual([]);
  });

  test('fires a hold instead of a tap after a long press', async () => {
    const { fired, press } = setup({ tap_action: { action: 'more-info' }, hold_action: { action: 'navigate' } });

    press(600);

    expect(fired).toEqual([ 'hold' ]);
  });

  test('still taps after a short press when a hold action is set', async () => {
    const { fired, press } = setup({ tap_action: { action: 'more-info' }, hold_action: { action: 'navigate' } });

    press(100);

    expect(fired).toEqual([ 'tap' ]);
  });

  test('waits for a possible second tap when a double tap action is set', async () => {
    const { fired, press } = setup({ tap_action: { action: 'more-info' }, double_tap_action: { action: 'navigate' } });

    press();
    expect(fired).toEqual([]);

    jest.advanceTimersByTime(300);
    expect(fired).toEqual([ 'tap' ]);
  });

  test('fires a double tap', async () => {
    const { fired, press } = setup({ tap_action: { action: 'more-info' }, double_tap_action: { action: 'navigate' } });

    press();
    jest.advanceTimersByTime(100);
    press();
    jest.runAllTimers();

    expect(fired).toEqual([ 'double_tap' ]);
  });

  test('taps with the keyboard', async () => {
    const { element, fired } = setup({ tap_action: { action: 'more-info' } });
    const event = new Event('keydown', { cancelable: true });

    Object.assign(event, { key: 'Enter' });
    element.dispatchEvent(event);

    expect(fired).toEqual([ 'tap' ]);
    expect(event.defaultPrevented).toBe(true);
  });

  test('stops listening once disconnected', async () => {
    const { fired, handler, press } = setup({ tap_action: { action: 'more-info' } });

    handler.disconnect();
    press();

    expect(fired).toEqual([]);
  });
});

describe('hasAnyAction', (): void => {
  test('ignores missing and "none" actions', async () => {
    expect(hasAnyAction({})).toBe(false);
    expect(hasAnyAction({ tap_action: { action: 'none' } })).toBe(false);
    expect(hasAnyAction({ hold_action: { action: 'more-info' } })).toBe(true);
  });
});
