# 🗑️ TrashCard

**Never forget garbage collection day again.** TrashCard is a Home Assistant dashboard card that shows your next trash pickups from your calendars.

[![Open your Home Assistant instance and open this repository in HACS.][my-hacs-badge]][my-hacs]

[![GitHub Release][releases-shield]][releases]
[![Home Assistant][ha-shield]](#requirements)
[![HACS Custom][hacs-shield]][hacs-custom]
[![License][license-shield]](LICENSE)
[![Build][build-badge]][actions]
[![HACS validation][hacs-validation-badge]][actions]

<img width="510" alt="TrashCard overview" src="https://github.com/idaho/hassio-trash-card/assets/664101/8adeaf6a-f236-4972-805d-e173c3aa554b">

> [!NOTE]
> This is a maintained fork of [idaho/hassio-trash-card](https://github.com/idaho/hassio-trash-card) by Florian Triebel, distributed under the same [Apache-2.0 license](LICENSE) (see [NOTICE](NOTICE)). Bugs and ideas: [open an issue][issues].

## Contents

- [Features](#features)
- [What's new](#whats-new)
- [Requirements](#requirements)
- [Installation](#installation)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [Examples](#examples)
- [Styles](#styles)
- [Troubleshooting](#troubleshooting)
- [Development](#development)
- [Credits](#credits)

## Features

- 🎨 **Your look:** colors, icons, labels or your own pictures for residual, organic, paper, recycling and any number of custom waste types.
- 🧩 **Three styles:** cards, chips or icons, with horizontal, vertical or grid layouts that fit sections dashboards.
- 📅 **Readable dates:** full date, countdown (`in 2 days`), weekday, or your own format with a `{{counter}}` placeholder.
- 🔎 **Smart filtering:** by title, description, location or all-day events; group by type and limit the number of entries.
- 👆 **Actions:** tap, hold and double tap, with every Home Assistant action (`more-info`, `navigate`, `url`, ...).
- 🖱️ **Visual editor** for every option, and YAML for those who prefer it.
- 🌍 **17 languages:** Catalan, Czech, Danish, Dutch, English, French, German, Hungarian, Italian, Latvian, Lithuanian, Norwegian (Bokmål), Polish, Portuguese (Brazil), Slovak, Slovenian, Swedish. Dates follow your Home Assistant language.

## What's new

| Version | Highlights |
| :------ | :--------- |
| [2.6.0][release-2.6.0] | Tap, hold and double tap actions with an **Interactions** section in the editor; the `debug` panel works again; fixes for configurations without an `others` pattern, the card picker preview and the visual editor. |
| [2.5.0][release-2.5.0] | `max_events`, `show_empty`, `ignore_time`, `match_description`, the `{{counter}}` placeholder, Catalan and Lithuanian; no more request flood or growing memory when a calendar fails; finished pickups disappear on time. |

Full details in the [changelog](CHANGELOG.md).

## Requirements

- Home Assistant **2025.3** or newer.
- At least one [calendar](https://www.home-assistant.io/integrations/calendar/) entity with your collection events: the Local Calendar, a CalDAV or ICS calendar, or a waste collection integration.

## Installation

### HACS (recommended)

Click the button to open this repository in HACS, then click **Download**:

[![Open your Home Assistant instance and open this repository in HACS.][my-hacs-badge]][my-hacs]

<details>
<summary>Without the button: add the repository by hand</summary>

This fork is not in the HACS default list yet, so it is added as a custom repository:

1. Open HACS in Home Assistant.
2. Open the menu (⋮) in the top right corner and choose **Custom repositories**.
3. Enter `https://github.com/aubierr/hassio-trash-card`, select the type **Dashboard** and click **Add**.
4. Search for "TrashCard", open it and click **Download**.

</details>

Reload your browser afterwards. HACS then offers updates like for any other repository.

> [!IMPORTANT]
> If the original TrashCard is already installed through HACS, remove it first so that only one `trashcard.js` is loaded.

<details>
<summary>Manual installation</summary>

1. Download `trashcard.js` from the [latest release][releases].
2. Copy it into your `config/www` folder.
3. Add it as a dashboard resource:
   - **UI:** _Settings_ → _Dashboards_ → ⋮ → _Resources_ → _Add resource_, URL `/local/trashcard.js`, type _JavaScript module_. If _Resources_ is missing, enable _Advanced mode_ in your user profile.
   - **YAML:** in the `lovelace` section of `configuration.yaml`:

     ```yaml
     resources:
       - url: /local/trashcard.js
         type: module
     ```

</details>

## Quick start

1. **Put your pickups in a calendar.** A dedicated "Garbage collection" calendar keeps things tidy. All-day events work best, and repeating events are supported.

   ![Calendar with collection events](https://github.com/user-attachments/assets/576d7446-c759-494b-996e-e60afd9210c7)

2. **Add the card.** Edit your dashboard, click **Add card**, search for **TrashCard** and pick your calendar. The editor starts with patterns for organic, paper, recycling and residual waste that you can rename and recolor.

3. **Match your event titles.** An event gets the look of a [pattern](#pattern) when its title contains the pattern text (case-insensitive), e.g. `paper` matches "Paper collection". Events that match nothing use the `others` pattern.

The smallest YAML configuration:

```yaml
type: custom:trash-card
entities:
  - calendar.garbage_collection
pattern:
  - type: paper
    pattern: paper
    label: Paper
    icon: mdi:newspaper
    color: blue
  - type: others
    icon: mdi:dump-truck
    color: purple
```

## Configuration

Every option is available in the visual editor. In YAML:

### Events

| Name                    | Type             | Default    | Description |
| :---------------------- | :--------------- | :--------- | :---------- |
| `entities`              | list of entities | Required   | The calendar(s) containing the collection events. |
| `pattern`               | list of [patterns](#pattern) | Required | How to recognize each kind of trash and how to display it. |
| `next_days`             | number           | `2`        | How many days ahead the card looks for events. |
| `event_grouping`        | boolean          | `false`    | Only show the next event of each pattern. Cards created with the editor start with `true`. |
| `max_events`            | number           | all        | Maximum number of entries, e.g. `4` for a stable layout. Applied after `event_grouping`. `0` shows all. |
| `filter_events`         | boolean          | `false`    | Only show events that match a pattern (`others` is never shown). |
| `match_description`     | boolean          | `false`    | Also search the patterns in the event description. An event can then show up once per matching pattern. |
| `location`              | string           | Optional   | Only use events whose location contains this text. |
| `only_all_day_events`   | boolean          | `false`    | Ignore events with a start and end time. |
| `ignore_time`           | boolean          | `false`    | Treat events with a time as all-day events. |
| `drop_todayevents_from` | time             | `10:00:00` | From this time, today's all-day events are hidden. |
| `refresh_rate`          | number           | `60`       | Minutes between two calendar checks (5 to 1440). The card also reloads at midnight and at `drop_todayevents_from`. |

### Display

| Name               | Type    | Default      | Description |
| :----------------- | :------ | :----------- | :---------- |
| `card_style`       | `card`, `chip` or `icon` | `card` | See [Styles](#styles). |
| `layout`           | `default`, `horizontal` or `vertical` | `default` | Layout of each card (`card` style). |
| `items_per_row`    | number  | `1`          | Cards per row (`card` style). |
| `alignment_style`  | `left`, `center`, `right` or `space` | `left` | Alignment of the chips (`chip` style). |
| `icon_size`        | number  | `40`         | Icon size in px (`icon` style). |
| `color_mode`       | `background` or `icon` | `background` | Apply the pattern color to the background or to the icon. |
| `with_label`       | boolean | `true`       | Show the label next to the date (`card` and `chip` styles). |
| `use_summary`      | boolean | `false`      | Show the event title instead of the pattern label. |
| `day_style`        | `default`, `counter`, `weekday` or `custom` | `default` | Date as a full date, a countdown, a weekday, or `day_style_format`. Today and Tomorrow always use their own words. |
| `day_style_format` | string  | `yyyy.MM.dd` | For `day_style: custom`, see [Custom date formats](#custom-date-formats). |
| `hide_time_range`  | boolean | `false`      | Hide the time of events that are not all-day events. |
| `show_empty`       | boolean | `false`      | Show a "no pickup" placeholder instead of hiding the card when there is no event. |
| `debug`            | boolean | `false`      | Show a panel with the calendar data and how it was processed. |

In a sections dashboard, the `card` style fills the height set in the card's layout tab.

### Actions

| Name                | Default | Triggered by |
| :------------------ | :------ | :----------- |
| `tap_action`        | `none`  | a tap or click, or Enter on the keyboard |
| `hold_action`       | `none`  | a press of half a second |
| `double_tap_action` | `none`  | two quick taps |

Each takes a [Home Assistant action](https://www.home-assistant.io/dashboards/actions/). `more-info` opens the first calendar of `entities`. In the editor, they are in the **Interactions** section.

```yaml
tap_action:
  action: more-info
hold_action:
  action: navigate
  navigation_path: /calendar
```

### Pattern

| Name            | Type    | Default  | Description |
| :-------------- | :------ | :------- | :---------- |
| `type`          | `organic`, `paper`, `recycle`, `waste`, `others` or `custom` | Required | Kind of trash. Use `custom` as often as you need. `others` styles the events that match no pattern; without it they get a purple `mdi:dump-truck`. |
| `label`         | string  | Optional | Text shown for this type. |
| `icon`          | string  | Optional | Icon, e.g. `mdi:recycle`. |
| `color`         | string  | Optional | `red`, `pink`, `purple`, `deep-purple`, `indigo`, `blue`, `light-blue`, `cyan`, `teal`, `green`, `light-green`, `lime`, `yellow`, `amber`, `orange`, `deep-orange`, `brown`, `light-grey`, `grey`, `dark-grey`, `blue-grey`, `black`, `white`, `primary`, `accent` or `disabled`. |
| `pattern`       | string  | Optional | Text searched in the event title (case-insensitive). Not used for `others`. |
| `pattern_exact` | boolean | `false`  | The title must equal the pattern instead of containing it. |
| `picture`       | string  | Optional | Image shown instead of the icon, e.g. `/local/bins/paper.png` for `config/www/bins/paper.png`. |

### Custom date formats

With `day_style: custom`, `day_style_format` takes [Luxon tokens](https://moment.github.io/luxon/#/formatting?id=table-of-tokens) and the `{{counter}}` placeholder:

| `day_style_format`               | Example output          |
| :------------------------------- | :---------------------- |
| `dd.MM.yyyy`                     | `10.01.2025`            |
| `"{{counter}} 'on' dd.MM.yyyy"`  | `in 2 days on 10.01.2025` |
| `"{{counter}} (cccc)"`           | `in 2 days (Friday)`    |

Unknown placeholders such as `{{not_supported}}` are kept as they are. Today and Tomorrow use their own words instead of the format.

## Examples

<details open>
<summary>Calendar, configuration and result</summary>

_The red and yellow bins are collected every fortnight on Thursdays, the red and green bins on the other Thursdays._

![Calendar events](https://github.com/user-attachments/assets/6d72dce1-f2d4-4c7f-a4af-be42c95068b8)

![Card configuration](https://github.com/user-attachments/assets/a40f01bb-3630-4a89-9eee-ac88bbd0d7e8)

![Result with pictures](https://github.com/user-attachments/assets/3edb54f2-7232-4d20-8b48-bc947e7abddc)

</details>

<details>
<summary>Full YAML configuration</summary>

```yaml
type: custom:trash-card
entities:
  - calendar.waste_collection
card_style: card
layout: vertical
items_per_row: 4
event_grouping: true
next_days: 300
max_events: 4
show_empty: true
day_style: counter
drop_todayevents_from: '10:00:00'
tap_action:
  action: more-info
pattern:
  - label: Organic
    icon: mdi:flower
    pattern: brown
    color: light-green
    type: organic
  - label: Paper
    icon: mdi:newspaper-variant-multiple-outline
    color: indigo
    pattern: blue
    type: paper
  - label: Recycling
    pattern: yellow
    icon: mdi:recycle-variant
    color: amber
    type: recycle
  - label: Waste
    pattern: grey
    icon: mdi:trash-can
    color: dark-grey
    type: waste
  - label: Electronics
    icon: mdi:electron-framework
    color: pink
    type: custom
    pattern: electronics
  - icon: mdi:dump-truck
    color: purple
    type: others
```

</details>

<details>
<summary>One event listing several types (ReCollect Waste and similar)</summary>

Some integrations create one event per pickup day and list the types in its description (`Pickup types: Garbage, Glass Recycle`). With `match_description`, each matching pattern becomes its own entry:

```yaml
type: custom:trash-card
entities:
  - calendar.recollect_waste
match_description: true
event_grouping: true
pattern:
  - label: Garbage
    pattern: garbage
    icon: mdi:trash-can
    color: dark-grey
    type: waste
  - label: Glass
    pattern: glass
    icon: mdi:bottle-wine
    color: green
    type: recycle
  - icon: mdi:dump-truck
    color: purple
    type: others
```

</details>

## Styles

| Cards (`card_style: card`) | Chips (`card_style: chip`) |
| :---: | :---: |
| ![Cards](https://github.com/idaho/hassio-trash-card/assets/664101/f3f3130c-172f-42dc-aaca-2bc0c9a3bc26) | <img alt="Chips" src="https://github.com/idaho/hassio-trash-card/assets/664101/c420d073-c65d-41cc-8d47-c296c1c03fd4"> |
| **Icons (`card_style: icon`)** | **Pictures instead of icons** |
| <img alt="Icons" src="https://github.com/idaho/hassio-trash-card/assets/664101/b1509694-7ece-49a4-8f84-6298731e315f"> | <img alt="Pictures" src="https://github.com/idaho/hassio-trash-card/assets/664101/212537e0-65d3-4c2c-a25c-9431d7ff04b9"> |

## Troubleshooting

| Problem | What to do |
| :------ | :--------- |
| The card is not shown | Without events in the next `next_days` days the card hides itself: increase `next_days` or enable `show_empty`. |
| Wrong or missing events | Enable `debug: true` and look at the panel above the card. |
| An event gets the wrong look | Check that its title contains the `pattern` text, or enable `match_description` if the types are in the description. |
| Colors are ignored | Some themes override card colors: try the default theme. |
| Two TrashCards are loaded | Remove the original TrashCard from HACS and keep only this one. |

Still stuck? [Open an issue][issues] with your configuration, your Home Assistant and TrashCard versions, and the debug data.

## Development

```bash
npm ci          # install (Node.js 22.22 or newer)
npm start       # rebuild on change and serve dist/ on port 5200
npm run qa      # lint + tests
npm run build   # dist/trashcard.js
```

To release, add the changes to the [changelog](CHANGELOG.md), merge them into `main`, then run the **Create new version** workflow in the **Actions** tab with the new version number (e.g. `2.6.1`). It lints, tests and builds the card, tags the version and publishes the GitHub release with `trashcard.js`, which HACS offers as an update. No secret is needed.

## Credits

TrashCard was created by [Florian Triebel (idaho)](https://github.com/idaho) and its contributors. If you like the card, you can support the original author:

<a href="https://www.buymeacoffee.com/idaho" target="_blank"><img src="https://www.buymeacoffee.com/assets/img/custom_images/white_img.png" alt="Buy Me A Coffee"></a>

<!-- Links -->
[my-hacs-badge]: https://my.home-assistant.io/badges/hacs_repository.svg
[my-hacs]: https://my.home-assistant.io/redirect/hacs_repository/?owner=aubierr&repository=hassio-trash-card&category=plugin
[releases-shield]: https://img.shields.io/github/release/aubierr/hassio-trash-card.svg?style=for-the-badge
[releases]: https://github.com/aubierr/hassio-trash-card/releases
[release-2.6.0]: https://github.com/aubierr/hassio-trash-card/releases/tag/2.6.0
[release-2.5.0]: https://github.com/aubierr/hassio-trash-card/releases/tag/2.5.0
[ha-shield]: https://img.shields.io/badge/Home%20Assistant-2025.3%2B-41BDF5.svg?style=for-the-badge&logo=homeassistant&logoColor=white
[license-shield]: https://img.shields.io/github/license/aubierr/hassio-trash-card.svg?style=for-the-badge
[hacs-shield]: https://img.shields.io/badge/HACS-Custom-41BDF5.svg?style=for-the-badge
[hacs-custom]: https://hacs.xyz/docs/faq/custom_repositories/
[build-badge]: https://img.shields.io/github/actions/workflow/status/aubierr/hassio-trash-card/build.yml?label=Build&style=for-the-badge
[hacs-validation-badge]: https://img.shields.io/github/actions/workflow/status/aubierr/hassio-trash-card/validate.yaml?label=HACS%20validation&style=for-the-badge
[actions]: https://github.com/aubierr/hassio-trash-card/actions
[issues]: https://github.com/aubierr/hassio-trash-card/issues
