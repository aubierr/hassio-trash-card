import { css, html, nothing } from 'lit';
import { customElement } from 'lit/decorators.js';
import { TRASH_CARD_NAME } from '../const';
import { BaseItemElement } from './BaseItemElement';
import setupCustomlocalize from '../../../localize';
import { hasEntities } from '../../../utils/hasEntities';
import { defaultHaCardStyle } from '../../../utils/defaultHaCardStyle';

@customElement(`${TRASH_CARD_NAME}-item-empty`)
class ItemEmpty extends BaseItemElement {
  public render () {
    if (!this.hass || !this.config) {
      return nothing;
    }

    const customLocalize = setupCustomlocalize(this.hass);

    if (!hasEntities(this.config.entities)) {
      return html`
      <ha-alert alert-type="error" .title="TrashCard">
        <b>${customLocalize('card.not_found.title')}</b>
        <div>${customLocalize('card.not_found.description')}</div>
      </ha-alert>
    `;
    }

    if (this.config.show_empty) {
      const nextDays = this.config.next_days ?? 2;
      const message = customLocalize(`card.empty.${nextDays > 1 ? 'no_events' : 'no_events_one'}`).replace('<DAYS>', `${nextDays}`);

      return html`
        <ha-card class="empty">
          <div class="content">
            <ha-icon icon="mdi:delete-empty-outline"></ha-icon>
            <span>${message}</span>
          </div>
        </ha-card>
      `;
    }

    return html`
      <ha-alert alert-type="warning" .title="TrashCard">
        <div><b>TrashCard</b></div>
        <div>${customLocalize('card.empty.description')}</div>
      </ha-alert>
    `;
  }

  public static get styles () {
    return [
      defaultHaCardStyle,
      css`
        :host {
          display: block;
          height: 100%;
        }
        ha-card.empty {
          height: 100%;
          flex-direction: row;
          align-items: center;
        }
        .content {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px;
          color: var(--secondary-text-color);
        }
        ha-icon {
          --mdc-icon-size: 24px;
          padding: 6px;
        }
      `
    ];
  }
}

export {
  ItemEmpty
};
