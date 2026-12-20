# Changelog

Releases 1.3.0 to 2.4.7 of the original project are described in the
[upstream release notes](https://github.com/idaho/hassio-trash-card/releases).
Releases of this fork are listed below and in its
[GitHub releases](https://github.com/aubierr/hassio-trash-card/releases).

## Unreleased

### Maintenance

* jest uses patched versions of `glob` and `minimatch` (4 Dependabot alerts, development only)
* README rewritten, with an "Open in HACS" button

## [2.6.0](https://github.com/aubierr/hassio-trash-card/releases/tag/2.6.0) (2026-12-20)

### Features

* `tap_action`, `hold_action` and `double_tap_action`, also in a new **Interactions** section of the visual editor (upstream #584, #154)

### Bug Fixes

* the `debug` option showed nothing since upstream 2.4; the debug panel is back
* an error was thrown on the first Home Assistant update, and display options waited for the next calendar request
* the card picker preview used the first entity of any kind instead of a calendar
* events matching no pattern had no icon or color when the pattern list has no `others` entry, and a configuration without `pattern` failed
* configurations with actions could not be opened in the visual editor
* mismatched closing tags in the chips, the editor and the debug panel, and an unclosed CSS rule in the chip style
* `full_size`, which had no effect, is removed from the visual editor (still accepted in YAML)

### Maintenance

* calendars are fetched in parallel
* ESLint 10 with maintained plugins (typescript-eslint 8, @stylistic, unicorn, import-x) replaces the unmaintained ESLint 8 configuration

## [2.5.0](https://github.com/aubierr/hassio-trash-card/releases/tag/2.5.0) (2026-12-20)

Requires Home Assistant 2025.3 or newer.

### Features

* `max_events` option to limit the number of displayed entries (upstream #588)
* `show_empty` option to keep the card visible with a placeholder when there is no pickup (upstream #594, #550)
* `match_description` option to also search the patterns in the event description (upstream #587)
* `ignore_time` option to treat timed events as all-day events (upstream #590)
* `{{counter}}` placeholder in custom date formats (upstream #589)
* Catalan (upstream #597) and Lithuanian (upstream #565) translations; every language now has all texts

### Bug Fixes

* stop sending a calendar request on every Home Assistant update when the calendar fails, a cause of growing memory use and browser crashes (upstream #484, #483)
* reload at day change and when `drop_todayevents_from` is reached, and never keep showing finished pickups (upstream #592, #571)
* `drop_todayevents_from` compared minutes wrongly (10:15 counted as after 10:30)
* default custom date format rendered `10.00.YYYY` instead of `yyyy.MM.dd`
* the card style fills the height given in a sections dashboard (upstream #596)
* capitalised Today/Tomorrow in English (upstream #591)
* replace `mwc-button`, removed from Home Assistant, in the pattern editor

### Maintenance

* dependencies and build tools updated (lit 3.3, luxon 3.7, rollup 5, TypeScript 5.9, jest 30); Node 22 or newer for development
* license metadata aligned with Apache-2.0, third-party licenses kept in `trashcard.js`, `NOTICE` added

## [1.2.2](https://github.com/idaho/hassio-trash-card/compare/1.2.1...1.2.2) (2023-12-15)


### Bug Fixes

* adjust link of help icon in editor card ([#111](https://github.com/idaho/hassio-trash-card/issues/111)) ([2765e49](https://github.com/idaho/hassio-trash-card/commit/2765e49a1db4788f4c044ad5620c64d40e1bc12f))
* invalid date in cases its not a full day event ([#109](https://github.com/idaho/hassio-trash-card/issues/109)) ([7f831c8](https://github.com/idaho/hassio-trash-card/commit/7f831c8f52c7851cc4dbaee2670a1995b0c8943b))

## [1.2.1](https://github.com/idaho/hassio-trash-card/compare/1.2.0...1.2.1) (2023-12-13)


### Bug Fixes

* editor labels ([#108](https://github.com/idaho/hassio-trash-card/issues/108)) ([3a0b57f](https://github.com/idaho/hassio-trash-card/commit/3a0b57fc772f6207980c198a925480299278662c))

# [1.2.0](https://github.com/idaho/hassio-trash-card/compare/1.1.0...1.2.0) (2023-12-13)


### Bug Fixes

* actions install job ([#90](https://github.com/idaho/hassio-trash-card/issues/90)) ([c2d7360](https://github.com/idaho/hassio-trash-card/commit/c2d736090c98d6205a4b95c1c0dea6b5e03d4fad))
* add full_size option to readme and visual editor ([#107](https://github.com/idaho/hassio-trash-card/issues/107)) ([2e5e0b4](https://github.com/idaho/hassio-trash-card/commit/2e5e0b43159fffa922488bd252f5e0f91943492a))
* bump lovelace-mushroom from v3.0.5 to v3.1.0 ([#36](https://github.com/idaho/hassio-trash-card/issues/36)) ([bc94643](https://github.com/idaho/hassio-trash-card/commit/bc9464385b746b9cf70f24687c0fd5729eedccd0))


### Features

* add config for date range ([#106](https://github.com/idaho/hassio-trash-card/issues/106)) ([3f9a970](https://github.com/idaho/hassio-trash-card/commit/3f9a970052351ed7c78541a14f262cfff4a5e17d))
* add french translations ([#105](https://github.com/idaho/hassio-trash-card/issues/105)) ([8786a2d](https://github.com/idaho/hassio-trash-card/commit/8786a2d1ed817e6e7532994073a840302e690266))

# [1.1.0](https://github.com/idaho/hassio-trash-card/compare/1.0.1...1.1.0) (2023-12-04)


### Features

* add configuration value to set full size card ([#88](https://github.com/idaho/hassio-trash-card/issues/88)) ([35fd092](https://github.com/idaho/hassio-trash-card/commit/35fd092373dc90c97020e41a16b7001d371c1f5b))
* add language slovak ([1755fd4](https://github.com/idaho/hassio-trash-card/commit/1755fd4396e0b1f5213de76ccb2984e5e69864b6))

## [1.0.1](https://github.com/idaho/hassio-trash-card/compare/1.0.0...1.0.1) (2023-08-25)


### Bug Fixes

* bump home-assistant-js-websocket from 8.1.0 to 8.2.0 ([#13](https://github.com/idaho/hassio-trash-card/issues/13)) ([bcc6876](https://github.com/idaho/hassio-trash-card/commit/bcc6876f4b0810eb897598f1a4694f2a1e444378))
* bump lit from 2.7.6 to 2.8.0 ([#9](https://github.com/idaho/hassio-trash-card/issues/9)) ([6dc266a](https://github.com/idaho/hassio-trash-card/commit/6dc266a1a3841c5a723ea80ca4d4bc624234d531))
* bump superstruct from 0.15.2 to 1.0.3 ([#11](https://github.com/idaho/hassio-trash-card/issues/11)) ([c56d8ce](https://github.com/idaho/hassio-trash-card/commit/c56d8ce27c139e93497b5ee6ef70c9d8b9161d16))
* normalise name over the whole project ([#4](https://github.com/idaho/hassio-trash-card/issues/4)) ([a716170](https://github.com/idaho/hassio-trash-card/commit/a7161701179128eb678f481f5ab6531c373354a2))
* update README with installation via HACS ([#23](https://github.com/idaho/hassio-trash-card/issues/23)) ([fae1974](https://github.com/idaho/hassio-trash-card/commit/fae197472402cbec268ce3a2b9f7ccad454057f4))

# 1.0.0 (2023-08-16)


### Features

* initial commit of working trash-card ([#1](https://github.com/idaho/hassio-trash-card/issues/1)) ([4d6f83e](https://github.com/idaho/hassio-trash-card/commit/4d6f83e072823a43363671f32f392ec99787786c))
