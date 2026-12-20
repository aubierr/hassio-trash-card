import { fireEvent } from './fireEvent';

type ActionType = 'tap' | 'hold' | 'double_tap';

interface ActionConfig {
  action: string;
  [key: string]: unknown;
}

interface ActionsConfig {
  entity?: string;
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
  double_tap_action?: ActionConfig;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/naming-convention
  interface HASSDomEvents {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'hass-action': {
      config: ActionsConfig;
      action: ActionType;
    };
  }
}

// Same timings as the Home Assistant frontend.
const HOLD_TIME = 500;
const DOUBLE_TAP_TIME = 250;

const hasAction = (config?: ActionConfig): boolean =>
  config !== undefined && config.action !== 'none';

const hasAnyAction = (config: ActionsConfig): boolean =>
  hasAction(config.tap_action) || hasAction(config.hold_action) || hasAction(config.double_tap_action);

/**
 * Turns pointer and keyboard input on an element into Home Assistant actions
 * (tap, hold, double tap). Home Assistant runs them when it receives the
 * `hass-action` event, exactly as for its own cards.
 */
class ActionHandler {
  private holdTimer?: ReturnType<typeof setTimeout>;

  private tapTimer?: ReturnType<typeof setTimeout>;

  private held = false;

  private pressed = false;

  public constructor (
    private readonly element: HTMLElement,
    private readonly getConfig: () => ActionsConfig | undefined
  ) {}

  public connect (): void {
    this.element.addEventListener('pointerdown', this.onPointerDown);
    this.element.addEventListener('pointerup', this.onPointerUp);
    this.element.addEventListener('pointercancel', this.cancel);
    this.element.addEventListener('pointerleave', this.cancel);
    this.element.addEventListener('keydown', this.onKeyDown);
  }

  public disconnect (): void {
    this.element.removeEventListener('pointerdown', this.onPointerDown);
    this.element.removeEventListener('pointerup', this.onPointerUp);
    this.element.removeEventListener('pointercancel', this.cancel);
    this.element.removeEventListener('pointerleave', this.cancel);
    this.element.removeEventListener('keydown', this.onKeyDown);
    this.cancel();
    clearTimeout(this.tapTimer);
    this.tapTimer = undefined;
  }

  private readonly onPointerDown = (): void => {
    const config = this.getConfig();

    if (!config || !hasAnyAction(config)) {
      return;
    }

    this.pressed = true;
    this.held = false;

    if (hasAction(config.hold_action)) {
      this.holdTimer = setTimeout(() => {
        this.held = true;
        this.fire('hold');
      }, HOLD_TIME);
    }
  };

  private readonly onPointerUp = (): void => {
    if (!this.pressed) {
      return;
    }

    this.pressed = false;
    clearTimeout(this.holdTimer);

    if (this.held) {
      return;
    }

    if (!hasAction(this.getConfig()?.double_tap_action)) {
      this.fire('tap');

      return;
    }

    if (this.tapTimer) {
      clearTimeout(this.tapTimer);
      this.tapTimer = undefined;
      this.fire('double_tap');

      return;
    }

    this.tapTimer = setTimeout(() => {
      this.tapTimer = undefined;
      this.fire('tap');
    }, DOUBLE_TAP_TIME);
  };

  private readonly onKeyDown = (ev: Event): void => {
    const { key } = ev as KeyboardEvent;

    if (key === 'Enter' || key === ' ') {
      ev.preventDefault();
      this.fire('tap');
    }
  };

  private readonly cancel = (): void => {
    this.pressed = false;
    clearTimeout(this.holdTimer);
  };

  private fire (action: ActionType): void {
    const config = this.getConfig();
    const actionConfig = config?.[`${action}_action`];

    if (!config || !hasAction(actionConfig)) {
      return;
    }

    fireEvent(this.element, 'hass-action', { config, action });
  }
}

export {
  ActionHandler,
  hasAnyAction
};

export type {
  ActionsConfig
};
