# Atria

A natal chart read like a dashboard. Enter a birth date, time and place, and Atria builds a personal chart: profile, a year timeline of transits, an astrocartography globe and readings (destiny matrix, natal chart, work, partner, city and country, Atmakaraka). English and Russian.

Everything runs in the browser. The birth data is not sent anywhere and is not stored. There is no server, no analytics and no outside requests: fonts and city data ship with the page.

**Live:** [siavolkova.github.io/Atria](https://siavolkova.github.io/Atria/) · Case study: [Atria in the portfolio](https://designportfoliov2-pink.vercel.app/atria.html)

## What's inside

| Path | What it is |
| --- | --- |
| `index.html` | The built page: form, chart, RU/EN switch. Self-contained apart from `assets/`. |
| `src/` | Chart logic: `astro.js` (positions, houses), `matrix.js` (destiny matrix), `forecast.js` (transits, windows), `texts.js` and `dict.js` (readings), `wheel.js`, `app.js`, and the form `portfolio_ui.html`. |
| `template/` | Page markup, styles and the code of the My year and Globe pages. |
| `data/` | Cities, arcana texts, Chiron ephemeris, world map, time zones, and the libraries (astronomy-engine, a slim d3, topojson-client). |
| `i18n/` | English translation (`en.json`) and the scripts that apply it to the code. |
| `build.py` | Assembles `index.html` from the above. |

## Build

```bash
python3 build.py
```

Python 3, no dependencies.

## Calculation rules

- Planet positions from [astronomy-engine](https://github.com/cosinekitty/astronomy), Placidus houses.
- Orbs 2–3° for Jupiter and Saturn, 1–2° for the outer planets; applying aspects weigh more than separating ones; a station multiplies the effect ×1.5.
- Eclipses within 3° of the Sun, Moon and angles count.
- Without a birth time, houses, the Ascendant, MC and the globe are switched off instead of guessed.

Astrology is not proven science. The curves show how strong transits are under classical rules, not a mood forecast; turning those rules into numbers is an interpretation.

## Credits

Design and code: Anastasia Volkova. Built with Claude Code.
