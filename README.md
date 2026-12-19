# Atria

A natal chart read like a dashboard. Enter a birth date, time and place, and Atria builds a personal chart: profile, a year timeline sorted into six areas of life, an astrocartography globe and readings (destiny matrix, natal chart, work, partner, city and country, Atmakaraka). English and Russian.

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

## How My year works

The year page sorts transits by area of life instead of by planet: **work, money, home and moving, love, study and papers, energy and mood**.

1. Every day of the period, Jupiter, Saturn, Uranus, Neptune and Pluto are checked against up to 14 chart points in five aspects, plus the transiting node, eclipses and Jupiter and Saturn in the houses.
2. Each chart point carries the areas it speaks for, with a weight (the Sun counts fully for energy and half for work; the MC counts for work; with a birth time, the ruler of each house joins its area). A contact feeds those areas as support, pressure or a turning point.
3. For each day and area the sum becomes favourable, important change, tense or hard; periods shorter than five days are dropped.
4. Each period is named after its strongest cause in plain words; the full list of causes is in the tooltip.

Above the lanes: the destiny matrix year and age arcanum, the solar return (birthday to birthday) and the calendar-year forecast. Below: slow turns from progressions and directions, the life stage from the progressed Moon, and dots for exact dates. Under the chart: year tabs with a summary, windows for work, moving and meeting a partner, the luckiest and hardest days, and events by month.

## Calculation rules

- Planet positions from [astronomy-engine](https://github.com/cosinekitty/astronomy), Placidus houses.
- Orbs 3° for Jupiter and Saturn, 2° for the outer planets; a planet standing still weighs ×1.3.
- Eclipses within 3° of a chart point count.
- Without a birth time, houses, the Ascendant, MC and the globe are switched off instead of guessed.

Astrology is not proven science. The lanes show how classical rules read a chart, not what will happen; turning those rules into weights and thresholds is an interpretation.

## Credits

Design and code: Anastasia Volkova. Built with Claude Code.
