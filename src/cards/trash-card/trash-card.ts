import { getDayFromDate } from '../../utils/getDayFromDate';
import { isTodayAfter } from '../../utils/isTodayAfter';
import { registerCustomCard } from '../../utils/registerCustomCard';
import { css, html, LitElement, nothing } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';
import { TRASH_CARD_EDITOR_NAME, TRASH_CARD_NAME } from './const';
import { Debugger } from '../../utils/debugger';
import { getCalendarData } from '../../utils/getCalendarData';
import { getTimeZoneOffset } from '../../utils/getTimeZoneOffset';
import { fireEvent } from '../../utils/fireEvent';
import { hasEntities } from '../../utils/hasEntities';
import { ActionHandler, hasAnyAction } from '../../utils/actionHandler';

import './container';
import './items/empty';

import type { PropertyValues } from 'lit';
import type { TrashCardConfig } from './trash-card-config';
import type { HomeAssistant } from '../../utils/ha';
import type { CalendarItem } from '../../utils/calendarItem';
import type { BaseContainerElement } from './container/BaseContainerElement';

declare global {
  // eslint-disable-next-line @typescript-eslint/naming-convention
  interface HASSDomEvents {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'card-visibility-changed': { value: boolean };
  }
}

registerCustomCard({
  type: TRASH_CARD_NAME,
  name: 'TrashCard',
  description: 'TrashCard - indicates what type of trash will be picked up next based on your calendar entries 🗑️'
});

// Retry a failed calendar request after one minute.
const RETRY_RATE = 60 * 1_000;

const configDefaults = {
  with_label: true,
  debug: false
};

@customElement(TRASH_CARD_NAME)
export class TrashCard extends LitElement {
  // eslint-disable-next-line @typescript-eslint/naming-convention
  @state() private _hass?: HomeAssistant;

  public static async getConfigElement () {
    await import('./trash-card-editor');

    return document.createElement(TRASH_CARD_EDITOR_NAME);
  }

  public static getStubConfig (hass: HomeAssistant): Partial<TrashCardConfig> {
    const calendar = Object.keys(hass.states).find(entityId => entityId.startsWith('calendar.'));

    return {
      type: `custom:${TRASH_CARD_NAME}`,
      entities: calendar ? [ calendar ] : []
    };
  }

  @state() private config?: TrashCardConfig;

  @state() private currentItems?: CalendarItem[];

  private startDate: Date = new Date();

  private endDate: Date = new Date();

  private debugger?: Debugger;

  @property({ type: Boolean }) public preview = false;

  protected element?: BaseContainerElement;

  private lastFetch?: Date;

  private lastFetchFailed = false;

  private fetching = false;

  private lastDropAfter?: boolean;

  private readonly actionHandler = new ActionHandler(this, () => this.config && {
    // The more-info dialog opens the first calendar of the card.
    entity: this.config.entities?.[0],
    tap_action: this.config.tap_action,
    hold_action: this.config.hold_action,
    double_tap_action: this.config.double_tap_action
  });

  public connectedCallback (): void {
    super.connectedCallback();
    this.actionHandler.connect();
  }

  public disconnectedCallback (): void {
    super.disconnectedCallback();
    this.actionHandler.disconnect();
  }

  public get hass (): HomeAssistant | undefined {
    // eslint-disable-next-line no-underscore-dangle
    return this._hass;
  }

  public set hass (hass: HomeAssistant) {
    // eslint-disable-next-line no-underscore-dangle
    this._hass = hass;
  }

  public setConfig (config: TrashCardConfig): void {
    this.config = {
      ...configDefaults,
      ...config
    };

    this.debugger = new Debugger();
  }

  public setDateRange () {
    this.startDate = new Date();
    this.endDate = new Date();

    this.endDate.setDate(this.endDate.getDate() + (this.config?.next_days ?? 2) + 1);
  }

  protected fetchCurrentTrashData () {
    if (this.fetching || !this.hass || !this.config || !this.debugger || !hasEntities(this.config.entities)) {
      return;
    }

    this.setDateRange();

    const start = getDayFromDate(this.startDate);
    const end = getDayFromDate(this.endDate);

    const dropAfter = isTodayAfter(new Date(), this.config.drop_todayevents_from ?? '10:00:00');
    const timezoneOffset = getTimeZoneOffset();

    // Only one request at a time, and remember the attempt even if it fails:
    // otherwise every hass update (several per second) starts a new request.
    this.fetching = true;
    this.lastFetch = new Date();
    this.lastDropAfter = dropAfter;

    const requestConfig = this.config;

    getCalendarData(
      this.hass,
      this.config.entities,
      { start, end, dropAfter },
      this.debugger,
      this.config,
      timezoneOffset
    ).
      then((data: CalendarItem[]) => {
        this.lastFetchFailed = false;
        this.currentItems = data;
      }).
      catch(() => {
        this.lastFetchFailed = true;

        // Never keep showing pickups that are already over when the calendar can't be read.
        const now = new Date();

        this.currentItems = this.currentItems?.filter(item => item.date.end > now);
      }).
      finally(() => {
        this.fetching = false;

        // The configuration changed while loading: load again with the new one.
        if (this.config !== requestConfig) {
          this.fetchCurrentTrashData();
        }
      });
  }

  protected needsFetch (): boolean {
    if (!this.lastFetch) {
      return true;
    }

    const now = new Date();

    // A new day changes what "today", "tomorrow" and the counters mean.
    if (getDayFromDate(now) !== getDayFromDate(this.lastFetch)) {
      return true;
    }

    // Today's all-day events must disappear once drop_todayevents_from is reached.
    if (this.lastDropAfter !== isTodayAfter(now, this.config?.drop_todayevents_from ?? '10:00:00')) {
      return true;
    }

    const retryAfter = this.lastFetchFailed ? Math.min(RETRY_RATE, this.getRefreshRate()) : this.getRefreshRate();

    return now.getTime() - this.lastFetch.getTime() > retryAfter;
  }

  protected getRefreshRate (): number {
    return (this.config?.refresh_rate ?? 60) * 60 * 1_000;
  }

  protected shouldUpdate (changedProps: PropertyValues): boolean {
    if (changedProps.has('currentItems')) {
      return true;
    }

    changedProps.delete('currentItems');

    if (changedProps.has('config') || this.needsFetch()) {
      this.fetchCurrentTrashData();
    }

    // Display options apply at once, without waiting for the calendar.
    if (changedProps.has('config') || changedProps.has('preview')) {
      return true;
    }

    if (changedProps.has('_hass')) {
      const oldHass = changedProps.get('_hass') as HomeAssistant | undefined;

      // Only re-render for what the card displays: language, locale and theme.
      return !oldHass ||
        oldHass.language !== this.hass?.language ||
        oldHass.locale !== this.hass.locale ||
        oldHass.themes.theme !== this.hass.themes.theme ||
        oldHass.themes.darkMode !== this.hass.themes.darkMode;
    }

    return false;
  }

  protected update (changedProps: PropertyValues) {
    super.update(changedProps);

    if (!this.preview && !this.config!.show_empty && !this.config!.debug && hasEntities(this.config!.entities) && (!this.currentItems || this.currentItems.length === 0)) {
      this.style.display = 'none';
      this.toggleAttribute('hidden', true);
      fireEvent(this, 'card-visibility-changed', { value: false });

      return;
    }

    this.style.display = 'block';
    this.toggleAttribute('hidden', false);
    fireEvent(this, 'card-visibility-changed', { value: true });
  }

  protected updated (changedProps: PropertyValues): void {
    super.updated(changedProps);

    if (changedProps.has('config') && this.config) {
      const actionable = hasAnyAction(this.config);

      this.toggleAttribute('actionable', actionable);
      if (actionable) {
        this.setAttribute('role', 'button');
        this.tabIndex = 0;
      } else {
        this.removeAttribute('role');
        this.removeAttribute('tabindex');
      }
    }
  }

  public static readonly styles = css`
    :host {
      height: 100%;
    }

    :host([actionable]) {
      cursor: pointer;
    }
  `;

  protected render () {
    if (!this.config || !this.hass) {
      return nothing;
    }

    const debug = this.config.debug ?
      html`<trash-card-debug-container .logs=${this.debugger?.getLogs()}></trash-card-debug-container>` :
      nothing;

    return html`${debug}${this.renderContainer()}`;
  }

  private renderContainer () {
    const cardStyle = this.config!.card_style;

    if (cardStyle === 'chip') {
      return html`<trash-card-chips-container
        .config=${this.config}
        .items=${this.currentItems}
        .hass=${this.hass}
      ></trash-card-chips-container>`;
    }
    if (cardStyle === 'icon') {
      return html`<trash-card-icons-container
        .config=${this.config}
        .items=${this.currentItems}
        .hass=${this.hass}
      ></trash-card-icons-container>`;
    }

    return html`<trash-card-cards-container
      .config=${this.config}
      .items=${this.currentItems}
      .hass=${this.hass}
    ></trash-card-cards-container>`;
  }
}
