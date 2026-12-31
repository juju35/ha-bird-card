# Changelog

## 1.0.1 - 2026-12-31

### Fixes
- With `illustration_theme: night` on a light dashboard (or `day` on a dark one), the tiles keep readable colours: only the header follows the option.
- **Keyboard**: the focus stays on **Collection** and **Visits** once pressed.
- The mini card is folded back as soon as you leave the page, so that it no longer moves the dashboard when you come back.

### Performance
- The card computes nothing while its sensors have not changed, instead of reading every entity at each update.
- **Long histories** open faster: 60 observations are written at first, and the next ones as you scroll the list.
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster.

## 1.0.0 - 2026-12-30

### Features

- Browse garden bird observations by species or in chronological order.
- Play a local recording and see the most recent visit for each species.
- Expand the mini card in place and configure either card in the visual editor.
