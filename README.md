# ha-bird-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-bird-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-bird-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-bird-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-bird-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-bird-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-bird-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-bird-card)](https://github.com/juju35/ha-bird-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-bird-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-bird-card/main/images/icon.svg" alt="Bird Observatory Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-bird-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>


See which birds visited your garden, check the last sighting of each species and replay the recorded calls on your Home Assistant dashboard.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-bird-card&category=plugin)

| Card | What it shows |
|---|---|
| `custom:bird-card` | Species collection and individual visits |
| `custom:bird-mini-card` | Visit and species totals with an expandable view |

<img src="https://raw.githubusercontent.com/juju35/ha-bird-card/main/screenshots/collection.png" width="360" alt="Species collection"> <img src="https://raw.githubusercontent.com/juju35/ha-bird-card/main/screenshots/mini.png" width="360" alt="Compact view">

## Features

### Bird Observatory

Choose **Collection** to see a tile per species. The newest sighting comes first. The number on each tile counts observations in the supplied history. **Play** opens the most recent available recording of that species, which can be older than the displayed time.

Choose **Visits** to see every observation in reverse chronological order. Each visit uses its own recording. The badge shows the visit number within the supplied history, starting at 1 for the oldest observation.

### Bird Observatory Mini

The illustrated header shows the total number of visits and distinct species. Use the diagonal arrows at the top right to expand the card in place. Choose either view, then press the arrows again or click outside the card to close it.

## Supported integrations

The cards read a `bird_observations` list in the attributes of a sensor, whatever the detector. No detector publishes this list by itself yet: one of these integrations adapts its data.

| Integration | Use |
|---|---|
| [Template](https://www.home-assistant.io/integrations/template/) | Build the list from the entities of your detector, as in the [example](#example-sensor) |
| [MQTT sensor](https://www.home-assistant.io/integrations/sensor.mqtt/) | Read the list from a JSON message with `json_attributes_topic` |

The cards do not identify birds or record audio.

## Prerequisites

- Home Assistant 2024.8.0 or later.
- A sensor with a list named `bird_observations`. Each observation needs a species name and an ISO timestamp with time zone.
- Optional recordings must be playable in your browser and available at a path on the same Home Assistant origin.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-bird-card&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-bird-card` — Category: **Dashboard** (Lovelace)
3. Open **Bird Observatory Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you (`/local/community/ha-bird-card/bird-card.js`); the single file provides both cards.

### Manual

1. Download `bird-card.js` and the `bird-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-bird-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → ⋮ → Resources** → Add resource:
   - URL: `/local/bird-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

### Automatic discovery

```yaml
type: custom:bird-card
```

### Mini card with a selected source

```yaml
type: custom:bird-mini-card
title: Garden
view: visits
entities:
  - sensor.garden_birds
```

### Example sensor

To try both views without a detector, add this example under the existing `template:` section of your Home Assistant configuration. Replace the sample list with observations from your own source when ready.

```yaml
template:
  - sensor:
      - name: Garden birds
        state: "3"
        attributes:
          bird_observations: >-
            {{ [
              {"species": "Robin", "timestamp": "2026-03-14T08:02:00+01:00"},
              {"species": "Blue tit", "timestamp": "2026-03-14T09:05:00+01:00"},
              {"species": "Robin", "timestamp": "2026-03-14T10:42:00+01:00"}
            ] }}
```

For a recording, add a field such as `"audio": "/local/birds/robin.wav"` to one observation. The example path corresponds to `/config/www/birds/robin.wav`. Only use public files there. Anyone with the URL can access files under `/local/`.

### Options reference

| Option | Default | Editor | Description |
|---|---|---|---|
| `title` | Localized Birds | both | Header text |
| `view` | `collection` | both | Initial view, `collection` or `visits` |
| `animations` | `true` | both | The bird of the header breathes, blinks and sings, once there are visits. `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | `auto` | both | Follow Home Assistant or select `day` or `night` |
| `entities` | Automatic | YAML only | List of sensor entity IDs for either card |
| `zoom` | `true` | mini | Show the detail button |

## Screenshots

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-bird-card/main/screenshots/collection.png" width="360" alt="Collection"> | <img src="https://raw.githubusercontent.com/juju35/ha-bird-card/main/screenshots/collection-dark.png" width="360" alt="Collection at night"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-bird-card/main/screenshots/visits.png" width="360" alt="Visits"> | <img src="https://raw.githubusercontent.com/juju35/ha-bird-card/main/screenshots/visits-dark.png" width="360" alt="Visits at night"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-bird-card/main/screenshots/mini.png" width="360" alt="Mini"> | <img src="https://raw.githubusercontent.com/juju35/ha-bird-card/main/screenshots/mini-dark.png" width="360" alt="Mini at night"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-bird-card/main/screenshots/mini-expanded.png" width="360" alt="Expanded mini"> | <img src="https://raw.githubusercontent.com/juju35/ha-bird-card/main/screenshots/mini-expanded-dark.png" width="360" alt="Expanded mini at night"> |

### Animations

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-bird-card/main/screenshots/singing.gif" alt="the bird breathes, blinks and sings, light" width="380"> | <img src="https://raw.githubusercontent.com/juju35/ha-bird-card/main/screenshots/singing-dark.gif" alt="the bird breathes, blinks and sings, dark" width="380"> |

## How it works

The card discovers visible sensors with a `bird_observations` list, excluding diagnostic and configuration entities. A manual list replaces discovery. Unavailable sources, missing names and unreadable dates are skipped. Species names are grouped without regard to case or surrounding spaces. Times use the Home Assistant time zone when available.

The source decides how much history to keep. The card writes 60 tiles at first, and the next ones as you scroll the list. Removing a visit from the source also removes it from the card. Selecting multiple sensors that report the same visit counts it multiple times. Recordings load only when you press Play.

## Development

```bash
npm ci
npx playwright install chromium
pre-commit install
npm run check
npm test
npm run screenshots
python3 scripts/check_screenshots.py
pre-commit run --all-files
npx --yes jscpd@5.4.2 .
```

The entry point in `src/index.js` lists the modules in `src/bird/`. The build produces a classic script and 21 language files in `dist/`. The Screenshots workflow renders English examples in Chromium from synthetic data and commits them to the PR branch.

### Releasing

1. Update `package.json`, `package-lock.json` and the dated entry in the [changelog](https://github.com/juju35/ha-bird-card/blob/main/CHANGELOG.md) together. The build stamps the version in the script.
2. Merge the reviewed changes. Run the Release workflow manually on main to publish the bundle and translations.

## Translations

Both cards and their editor follow the language of Home Assistant.

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски (Serbian, Cyrillic) | `sr` |
| Srpski (Serbian, Latin) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## License

[MIT](https://github.com/juju35/ha-bird-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
