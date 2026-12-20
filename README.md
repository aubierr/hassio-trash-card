# 🗑️ TrashCard

[![GitHub Release][releases-shield]][releases]
[![License][license-shield]](LICENSE)
[![HACS Custom][hacs-shield]][hacs-custom]
[![Build][build-badge]][actions]
[![HACS validation][hacs-validation-badge]][actions]
[![GitHub Activity][commits-shield]][commits]

> [!NOTE]
> This is a fork of [idaho/hassio-trash-card](https://github.com/idaho/hassio-trash-card) by Florian Triebel, with modifications (see the git history and [NOTICE](NOTICE)). It is distributed under the same [Apache-2.0 license](LICENSE).
>
> Since version 2.5.0 it adds `max_events`, `show_empty`, `ignore_time`, `match_description`, the `{{counter}}` date placeholder, Catalan and Lithuanian, complete translations, and fixes for memory/request growth, stale pickups and the `drop_todayevents_from` time. See the [changelog](CHANGELOG.md) for details.
>
> Bugs and ideas for this fork: [open an issue][issues].

---
<img width="510" alt="new-overview" src="https://github.com/idaho/hassio-trash-card/assets/664101/8adeaf6a-f236-4972-805d-e173c3aa554b">

---

### Never forget garbage collection day again!

TrashCard is a custom Home Assistant card that displays your current and upcoming trash collection schedule.
It reads the events of one or more [calendar](https://www.home-assistant.io/integrations/calendar/) entities, such as the Local Calendar, a CalDAV/ICS calendar or a waste collection integration.

**Features**
- Colors, icons, labels or pictures for residual, organic, paper, recycling and any custom waste type.
- Three styles: cards, chips and icons.
- Dates as a full date, a countdown (`in 2 days`), a weekday or your own format.
- Filtering by name, location, all-day events or event description, and limiting the number of entries.
- Visual editor, and 17 languages: Catalan, Czech, Danish, Dutch, English, French, German, Hungarian, Italian, Latvian, Lithuanian, Norwegian (Bokmål), Polish, Portuguese (Brazil), Slovak, Slovenian, Swedish. Dates follow the Home Assistant language.

## Requirements

- Home Assistant **2025.3** or newer.
- At least one calendar entity containing the collection events.

## Installation

### HACS (custom repository)

This fork is not part of the HACS default list, so add it as a custom repository:

1. Open HACS in Home Assistant.
2. Open the menu (⋮) in the top right corner and choose **Custom repositories**.
3. Enter `https://github.com/aubierr/hassio-trash-card`, select the type **Dashboard** and click **Add**.
4. Search for "TrashCard", open it and click **Download** (latest version: see the release badge above).
5. Reload your browser.

Updates are then offered by HACS like for any other repository.

If the original TrashCard is already installed through HACS, remove it first so that only one `trashcard.js` resource is loaded.

### Manual

1. Download `trashcard.js` from the [latest release][releases].
2. Copy `trashcard.js` into your `config/www` folder.

You must then add a reference to `trashcard.js` in your Dashboard. There are two methods for doing this:

**Using the UI:**

- _Settings_ → _Dashboards_ → _More Options icon_ → _Resources_ → _Add Resource_ → Set _Url_ as `/local/trashcard.js` → Set _Resource type_ as `JavaScript Module`.

**Note:** If you do not see the Resources menu, you will need to enable _Advanced Mode_ in your _User Profile_.

**Using YAML:**

Add the following code to the `lovelace` section in `configuration.yaml`:

```yaml
resources:
  - url: /local/trashcard.js
    type: module
```

## Usage

### Create events in your calendar
In order for TrashCard to display information, your garbage collection schedule needs to be in a calendar.
Creating a dedicated "Garbage collection" calendar for this purpose is a good way to keep things organised.

![image](https://github.com/user-attachments/assets/576d7446-c759-494b-996e-e60afd9210c7)

**Notes:**
- All-day events work best. Events with a start and end time are shown with their time range (hide it with `hide_time_range`), or can be treated as all-day events with `ignore_time`.
- An event is matched to a [pattern](#pattern) when its title (the "summary") contains the pattern text. With `match_description`, the description is searched too.
- Any number of collection types is supported: use `custom` for every type beyond the predefined ones.
- Repeating events are supported.

## Configuration

The TrashCard cards can be configured using the Dashboard UI editor.

### Add a new card
1. In the Dashboard UI, select "Edit Dashboard" in the top right corner.
2. Click the "+ Add Card" button.
3. Find the Custom: TrashCard card in the list.
4. Set the entity to the calendar that contains the collection events.
5. Configure the display settings of the card using the options.

All the options listed below are available in the dashboard editor, but configuring via `yaml` is supported too.

#### Events

| Name                    | Type             | Default    | Description |
| :---------------------- | :--------------- | :--------- | :---------- |
| `entities`              | array of strings | Required   | The calendar(s) containing the collection events. |
| `pattern`               | array of [Pattern](#pattern) | Required | Patterns to detect the kind of trash and how to display it. |
| `next_days`             | number           | `2`        | How many days the card looks into the future to find the next events. |
| `event_grouping`        | boolean          | `false`    | Only display the next event per pattern, otherwise all events during the selected time are displayed. Cards created with the editor start with `true`. |
| `max_events`            | number           | Optional   | Limits the number of displayed events, e.g. `4` to always show the next 4 pickups for a stable dashboard layout. `0` or unset shows all of them. Applied after `event_grouping`, so with grouping enabled it limits the number of trash types shown. |
| `filter_events`         | boolean          | `false`    | Only display events that match one of the patterns (the `others` type is then never shown). |
| `match_description`     | boolean          | `false`    | Also look for the patterns in the event description, e.g. for calendars that list several pickup types in one event ("Pickup types: Garbage, Glass"). An event can then show up as several items. |
| `location`              | string           | Optional   | Only use events whose location contains this text. |
| `only_all_day_events`   | boolean          | `false`    | Only use all-day events and ignore events with a time. |
| `ignore_time`           | boolean          | `false`    | Treat events with a time as all-day events. |
| `drop_todayevents_from` | time             | `10:00:00` | From what time today's all-day events are hidden (format `hh:mm:ss`). |
| `refresh_rate`          | integer          | `60`       | Check for changes in the calendar every x minutes (5 to 1440). The card also reloads when the day changes and when `drop_todayevents_from` is reached. |

#### Display

| Name               | Type    | Default      | Description |
| :----------------- | :------ | :----------- | :---------- |
| `card_style`       | `card`, `chip` or `icon` | `card` | Display the events as standard cards, chips or the predefined icon layout. |
| `layout`           | `default`, `horizontal` or `vertical` | `default` | Layout of each card (`card` style). |
| `items_per_row`    | number  | `1`          | Number of cards per row (`card` style). |
| `alignment_style`  | `left`, `center`, `right` or `space` | `left` | Alignment of the chips (`chip` style). |
| `icon_size`        | integer | `40`         | Size of the icons in px (`icon` style). |
| `color_mode`       | `background` or `icon` | `background` | Whether the pattern color is applied to the background or to the icon. |
| `with_label`       | boolean | `true`       | Display the label next to the date (`card` and `chip` styles). |
| `use_summary`      | boolean | `false`      | Show the event title instead of the pattern label. |
| `day_style`        | `default`, `counter`, `weekday` or `custom` | `default` | How the date is displayed. `default` shows the localized date, `counter` shows the number of days until the event starts or ends, `weekday` shows the weekday name, and `custom` uses `day_style_format`. Today and Tomorrow always use their localized text. |
| `day_style_format` | string  | `yyyy.MM.dd` | Only for `day_style: custom`. [Luxon format](https://moment.github.io/luxon/#/formatting?id=table-of-tokens) with the optional `{{counter}}` placeholder, see [Custom date formats](#custom-date-formats). |
| `hide_time_range`  | boolean | `false`      | Hide the time of events that aren't all-day events. |
| `show_empty`       | boolean | `false`      | Keep the card visible with a "no pickup" placeholder when there is no event, instead of hiding it. Useful to keep a stable dashboard layout. |
| `debug`            | boolean | `false`      | Show a debug panel above the card with the calendar data and how it was processed. The card stays visible even without events. |

In a sections dashboard, the `card` style fills the height you give the card in the layout tab.

#### Actions

| Name                | Type   | Default | Description |
| :------------------ | :----- | :------ | :---------- |
| `tap_action`        | [action](https://www.home-assistant.io/dashboards/actions/) | `none` | Action when the card is tapped. |
| `hold_action`       | [action](https://www.home-assistant.io/dashboards/actions/) | `none` | Action when the card is held for half a second. |
| `double_tap_action` | [action](https://www.home-assistant.io/dashboards/actions/) | `none` | Action when the card is tapped twice quickly. |

All Home Assistant actions are supported (`more-info`, `navigate`, `url`, `perform-action`, ...). `more-info` opens the first calendar of `entities`. They can also be set in the visual editor, in the **Interactions** section.

```yaml
tap_action:
  action: more-info
hold_action:
  action: navigate
  navigation_path: /calendar
```

#### Custom date formats

With `day_style: custom`, the `{{counter}}` placeholder can be combined with Luxon date-format tokens.

```yaml
day_style: custom
day_style_format: "{{counter}} 'on' dd.MM.yyyy"
```
Example output:
```text
in 2 days on 10.01.2025
```

A weekday can be included with the Luxon `cccc` token:
```yaml
day_style: custom
day_style_format: "{{counter}} (cccc)"
```
Example output:
```text
in 2 days (Friday)
```
Unknown complete placeholders remain visible and unchanged. For example, `{{not_supported}} dd.MM.yyyy` is rendered with `{{not_supported}}` intact. Events scheduled for Today or Tomorrow use their localized text instead of the custom format.

#### Pattern

| Name            | Type    | Default  | Description |
| :-------------- | :------ | :------- | :---------- |
| `type`          | `organic`, `paper`, `recycle`, `waste`, `others` or `custom` | Required | Kind of trash. Use `custom` as often as needed for additional types. `others` is used for events that match no pattern; without an `others` entry they get the `mdi:dump-truck` icon in purple. |
| `label`         | string  | Optional | The label that will be displayed. |
| `icon`          | string  | Optional | The icon that will be displayed, e.g. `mdi:recycle`. |
| `color`         | string  | Optional | The color of the card or icon: `red`, `pink`, `purple`, `deep-purple`, `indigo`, `blue`, `light-blue`, `cyan`, `teal`, `green`, `light-green`, `lime`, `yellow`, `amber`, `orange`, `deep-orange`, `brown`, `light-grey`, `grey`, `dark-grey`, `blue-grey`, `black`, `white`, `primary`, `accent` or `disabled`. |
| `pattern`       | string  | Optional | Text searched in the event title (case-insensitive) to detect this type. Not used for `others`. |
| `pattern_exact` | boolean | `false`  | The event title must be exactly the pattern (case-insensitive) instead of containing it. |
| `picture`       | string  | Optional | Picture URL to display an image instead of the icon, e.g. `/local/bins/paper.png` for a file in `config/www/bins`. |

---

### Example calendar events
_The red and yellow bins are collected every fortnight on Thursdays. The red and green bins are collected every other fortnight on Thursdays._
![image](https://github.com/user-attachments/assets/6d72dce1-f2d4-4c7f-a4af-be42c95068b8)

### Example TrashCard configuration that displays the events shown above
![image](https://github.com/user-attachments/assets/a40f01bb-3630-4a89-9eee-ac88bbd0d7e8)

### Output of the configuration above, using a custom picture instead of an icon
![image](https://github.com/user-attachments/assets/3edb54f2-7232-4d20-8b48-bc947e7abddc)

### Example YAML configuration

```yaml
type: custom:trash-card
entities:
  - calendar.mags_abfuhrtermine
layout: vertical
event_grouping: true
drop_todayevents_from: '10:00:00'
next_days: 300
max_events: 4
show_empty: true
day_style: counter
card_style: card
color_mode: background
items_per_row: 4
refresh_rate: 60
with_label: true
filter_events: false
use_summary: false
hide_time_range: false
pattern:
  - label: Organic
    icon: mdi:flower
    pattern: braun
    color: light-green
    type: organic
  - label: Paper
    icon: mdi:newspaper-variant-multiple-outline
    color: indigo
    pattern: blau
    type: paper
  - label: Recycling
    pattern: gelb
    icon: mdi:recycle-variant
    color: amber
    type: recycle
  - pattern: grau
    icon: mdi:trash-can
    label: Waste
    color: dark-grey
    type: waste
  - icon: mdi:dump-truck
    color: purple
    type: others
  - label: Electric
    icon: mdi:electron-framework
    color: pink
    type: custom
    pattern: elektro
```

### Example: one calendar event listing several types

Some integrations, such as ReCollect Waste, create a single event per pickup day and list the types in its description (`Pickup types: Garbage, Glass Recycle`). With `match_description`, each matching pattern becomes its own item:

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

## Icons and Layouts

### Layout: icons
<img width="482" alt="layout-icons" src="https://github.com/idaho/hassio-trash-card/assets/664101/b1509694-7ece-49a4-8f84-6298731e315f">

### Layout: chips
<img width="1043" alt="layout-chips" src="https://github.com/idaho/hassio-trash-card/assets/664101/c420d073-c65d-41cc-8d47-c296c1c03fd4">

### Layout: cards
![layout-cards](https://github.com/idaho/hassio-trash-card/assets/664101/f3f3130c-172f-42dc-aaca-2bc0c9a3bc26)

### Using pictures instead of icons
<img width="1032" alt="with-image" src="https://github.com/idaho/hassio-trash-card/assets/664101/212537e0-65d3-4c2c-a25c-9431d7ff04b9">

## Troubleshooting

- **The card is not shown:** without events in the next `next_days` days the card hides itself. Increase `next_days` or enable `show_empty`.
- **Wrong or missing events:** enable `debug: true` and look at the debug data shown in the card; include it when you report a bug.
- **Colors are ignored:** some themes override the card colors; try the default theme to check.
- **Still stuck?** [Open an issue][issues] with your card configuration, your Home Assistant and TrashCard versions, and the debug data.

## Development

```bash
npm ci
npm run build   # dist/trashcard.js
npm run qa      # lint + tests
npm start       # rebuild on change and serve dist/ on port 5200
```

Requires Node.js 22.22 or newer.

### Releasing

1. Add the changes to [CHANGELOG.md](CHANGELOG.md) and merge them into `main`.
2. In the **Actions** tab, run the **Create new version** workflow with the new version (e.g. `2.5.1`).

The workflow lints, tests and builds the card, commits the version, tags it and publishes the GitHub release with `trashcard.js`, which HACS then offers as an update. No secret is needed.

## Credits

TrashCard was created by [Florian Triebel (idaho)](https://github.com/idaho) and its contributors. If you like the card, you can support the original author:

<a href="https://www.buymeacoffee.com/idaho" target="_blank"><img src="https://www.buymeacoffee.com/assets/img/custom_images/white_img.png" alt="Buy Me A Coffee" style="height: auto !important;width: auto !important;" ></a>

<!-- Badges -->
[releases-shield]: https://img.shields.io/github/release/aubierr/hassio-trash-card.svg?style=for-the-badge
[releases]: https://github.com/aubierr/hassio-trash-card/releases
[license-shield]: https://img.shields.io/github/license/aubierr/hassio-trash-card.svg?style=for-the-badge
[hacs-shield]: https://img.shields.io/badge/HACS-Custom-41BDF5.svg?style=for-the-badge
[hacs-custom]: https://hacs.xyz/docs/faq/custom_repositories/
[build-badge]: https://img.shields.io/github/actions/workflow/status/aubierr/hassio-trash-card/build.yml?label=Build&style=for-the-badge
[actions]: https://github.com/aubierr/hassio-trash-card/actions
[commits-shield]: https://img.shields.io/github/commit-activity/y/aubierr/hassio-trash-card.svg?style=for-the-badge
[commits]: https://github.com/aubierr/hassio-trash-card/commits/main
[hacs-validation-badge]: https://img.shields.io/github/actions/workflow/status/aubierr/hassio-trash-card/validate.yaml?label=HACS%20validation&style=for-the-badge
[issues]: https://github.com/aubierr/hassio-trash-card/issues
