/* eslint-disable @typescript-eslint/unbound-method */
import { guard } from 'lit/directives/guard.js';
import setupCustomlocalize from '../../localize';
import { css, html, LitElement, nothing } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import { fireEvent } from '../../utils/fireEvent';

import type { TrashCardConfig } from './trash-card-config';
import type { CSSResultGroup } from 'lit';
import type { ItemSettings } from '../../utils/itemSettings';
import type { HomeAssistant } from '../../utils/ha';

interface SubElementEditorConfig {
  index: number;
  elementConfig?: ItemSettings;
}

declare global {
  // eslint-disable-next-line @typescript-eslint/naming-convention
  interface HASSDomEvents {
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'edit-pattern-item': {
      subElementConfig: SubElementEditorConfig;
    };
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'delete-pattern-item': {
      index: number;
    };
    // eslint-disable-next-line @typescript-eslint/naming-convention
    'create-pattern-item': undefined;
  }
}

@customElement(`trash-card-pattern-editor`)
class TrashCardPatternEditor extends LitElement {
  @property({ attribute: false }) public hass?: HomeAssistant;

  @property({ attribute: false }) public pattern?: TrashCardConfig['pattern'];

  protected render () {
    if (!this.hass || !this.pattern) {
      return nothing;
    }

    const customLocalize = setupCustomlocalize(this.hass);

    return html`
      <div class="settings">
      ${guard([ this.pattern ],
    () => this.pattern!.map((settingsConfig, index) =>
      html`
          <div class="setting">
            <div class="icon">
              <ha-icon icon="${settingsConfig.icon}"></ha-icon>
            </div>

            <div class="special-row">
              <div>
                <span> ${

  // @ts-expect-error 2345
  settingsConfig.label ?? customLocalize(`editor.card.trash.pattern.type.${settingsConfig.type}`)}</span>
              </div>
            </div>

            <ha-icon-button
              .label=${customLocalize('editor.card.trash.pattern.edit')}
              class="edit-icon"
              .index=${index}
              @click=${this.editItem}
              >
              <ha-icon icon="mdi:pencil"></ha-icon>
            </ha-icon-button>
            <ha-icon-button
              .label=${customLocalize('editor.card.trash.pattern.delete')}
              class="delete-icon"
              .index=${index}
              .disabled=${settingsConfig.type !== 'custom'}
              @click=${this.deleteItem}
              >
              <ha-icon icon="mdi:close"></ha-icon>
            </ha-icon-button>
          </div>`))}

        <ha-button
          @click=${this.createItem}
          class="gui-mode-button"
        >${customLocalize('editor.card.trash.pattern.create')}</ha-button>
    </div>`;
  }

  private editItem (ev: Event): void {
    const { index } = ev.currentTarget as HTMLElement & { index: number };

    fireEvent(this, 'edit-pattern-item', {
      subElementConfig: {
        index,
        elementConfig: this.pattern![index]
      }
    });
  }

  private deleteItem (ev: Event): void {
    const { index } = ev.currentTarget as HTMLElement & { index: number };

    fireEvent(this, 'delete-pattern-item', {
      index
    });
  }

  private createItem (): void {
    fireEvent(this, 'create-pattern-item');
  }

  public static get styles (): CSSResultGroup {
    return [
      css`
        .settings {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            grid-gap: var(--spacing);
        }

        .setting {
            display: flex;
            align-items: center;
        }

        ha-icon {
            display: flex;
        }

        .setting .icon {
            padding-right: 8px;
        }

        .setting .icon > * {
            pointer-events: none;
        }

        .special-row {
            height: 60px;
            font-size: 16px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            flex-grow: 1;
        }

        .special-row div {
            display: flex;
            flex-direction: column;
        }

        .delete-icon,
        .edit-icon {
            --mdc-icon-button-size: 36px;
            color: var(--secondary-text-color);
        }

        .secondary {
            font-size: 12px;
            color: var(--secondary-text-color);
        }
        `
    ];
  }
}

export {
  TrashCardPatternEditor
};

export type {
  SubElementEditorConfig
};
