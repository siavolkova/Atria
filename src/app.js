// Atria — оболочка одного файла: считает карту по данным человека и показывает все страницы.
(function () {
  const P = JSON.parse(document.getElementById('person').textContent);
  const fem = P.gender !== 'm';
  const G = s => String(s).replace(/\{([^|{}]*)\|([^{}]*)\}/g, (m, f, mm) => fem ? f : mm);
  const X = ATRIA_X; DICT.HOUSES = X.HOUSES;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const timeKnown = P.timeKnown !== false;
  const hasGeo = P.lat != null && P.lon != null && P.lat !== '' && P.lon !== '';
  const birth = { y: +P.y, m: +P.m, d: +P.d, hh: timeKnown ? +P.hh : 12, mi: timeKnown ? +P.mi : 0, tz: +P.tz || 0, lat: hasGeo ? +P.lat : null, lon: hasGeo ? +P.lon : null, timeKnown: timeKnown && hasGeo };
  const n = ASTRO.natal(birth), mx = MATRIX.calc(birth.d, birth.m, birth.y);
  const H = n.hasHouses;
  const name = (P.name || '').trim() || 'Карта';
  const MONG = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const pad = v => String(v).padStart(2, '0');
  const tzS = 'UTC' + (birth.tz >= 0 ? '+' : '−') + String(Math.abs(birth.tz)).replace('.', ',');
  const dateLong = `${birth.d} ${MONG[birth.m - 1]} ${birth.y}`;
  const timeS = timeKnown ? `${pad(P.hh)}:${pad(P.mi)}` : 'время неизвестно';
  const city = P.city || (hasGeo ? `${(+P.lat).toFixed(2)}°, ${(+P.lon).toFixed(2)}°` : '');
  const birthLine = `рождение <b>${dateLong}, ${timeS}</b>${city ? ' · ' + esc(city) : ''}${timeKnown ? ' · ' + tzS : ''}`;
  document.title = name + ' · Atria';
  const acg = H ? ASTRO.acgLines(n.date) : null;
  const T = TEXTS.build({ AS: ASTRO, M: MATRIX, D: DICT, X, natal: n, mx, birth, G, name, cityLabel: city, acg });
  const TABS = T.TABS.filter(t => H || t[0] !== 'place');
  const NAMES = Object.fromEntries(TABS.map(t => [t[0], t[1]]));
  const svgUri = s => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);
  const MSVG = svgUri(MATRIX.svg(mx)), NSVG = svgUri(WHEEL.svg(n));

  // ---------- боковое меню ----------
  const NAV = [[null, [['profile', 'Профиль'], ['year', 'Мой год']].concat(H ? [['globe', 'Глобус']] : [])], ['Разборы', TABS.map(t => [t[0], t[1]])]];
  const side = document.getElementById('side');
  side.innerHTML = `<a class="brand" href="#profile"><i><img src="data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjE3MiAxNzIgNjgwIDY4MCI+PGRlZnM+CjxyYWRpYWxHcmFkaWVudCBpZD0iYmciIGN4PSI1MCUiIGN5PSI0MiUiIHI9IjcwJSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjMTYyMTNBIi8+PHN0b3Agb2Zmc2V0PSIuNTUiIHN0b3AtY29sb3I9IiMwRTE0MjIiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiMwQTBEMTMiLz48L3JhZGlhbEdyYWRpZW50Pgo8cmFkaWFsR3JhZGllbnQgaWQ9Imdsb3ciIGN4PSI1MCUiIGN5PSI1MCUiIHI9IjUwJSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjM0I4MkY2IiBzdG9wLW9wYWNpdHk9Ii4zNSIvPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzNCODJGNiIgc3RvcC1vcGFjaXR5PSIwIi8+PC9yYWRpYWxHcmFkaWVudD4KPGxpbmVhckdyYWRpZW50IGlkPSJsdCIgeDE9IjAiIHkxPSIwIiB4Mj0iMSIgeTI9IjEiPjxzdG9wIG9mZnNldD0iMCIgc3RvcC1jb2xvcj0iI0JGREJGRSIvPjxzdG9wIG9mZnNldD0iLjUiIHN0b3AtY29sb3I9IiM5M0M1RkQiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNEOEI0RkUiLz48L2xpbmVhckdyYWRpZW50Pgo8bGluZWFyR3JhZGllbnQgaWQ9ImRrIiB4MT0iMCIgeTE9IjAiIHgyPSIxIiB5Mj0iMSI+PHN0b3Agb2Zmc2V0PSIwIiBzdG9wLWNvbG9yPSIjM0I4MkY2Ii8+PHN0b3Agb2Zmc2V0PSIuNTUiIHN0b3AtY29sb3I9IiM2MzY2RjEiLz48c3RvcCBvZmZzZXQ9IjEiIHN0b3AtY29sb3I9IiNBODU1RjciLz48L2xpbmVhckdyYWRpZW50Pgo8L2RlZnM+PHBhdGggZD0iTTU5Ni40LDQ0MS43IEw2MDYuNSw0NzIuOSBMNjUyLjksNTY0LjAgTDY2OC4yLDU1OS4wIEw2MjMuMiw0NTAuNCBMNTk2LjQsNDQxLjdaTTU3My4wLDM2NC44IEw1NzMuNiwzNjUuMSBMNTkxLjcsMzc0LjMgTDUxNC41LDE4OC4wIEw1MTQuNSwxODkuNyBMNTcxLjIsMzY0LjIgTDU3Mi4zLDM2NC42IEw1NzMuMCwzNjQuOFpNNzQyLjgsNzM5LjMgTDY4NS44LDYwMS43IEw2NzUuMCw2MDcuMiBMNzQxLjcsNzM4LjEgTDc0Mi44LDczOS4zWiIgZmlsbD0idXJsKCNsdCkiLz48cGF0aCBkPSJNNjY1LjcsNDcxLjAgTDc0Mi44LDI4NC43IEw3NDEuNywyODUuOSBMNjU4LjMsNDQ5LjQgTDY1OC45LDQ1MC40IEw2NTkuMiw0NTEuMCBMNjU5LjQsNDUxLjcgTDY2NS43LDQ3MS4wWk02MjEuNCw1MjEuOSBMNjA2LjUsNTUxLjEgTDU3NC45LDY0OC40IEw1ODkuMiw2NTUuNyBMNjM0LjIsNTQ3LjAgTDYyMS40LDUyMS45Wk01MTQuNSw4MzQuMyBMNTE0LjUsODM2LjAgTDU3MS41LDY5OC4zIEw1NTkuOSw2OTQuNiBMNTE0LjUsODM0LjNaIiBmaWxsPSJ1cmwoI2x0KSIvPjxwYXRoIGQ9Ik02NDkuNyw1OTEuNyBMODM2LjAsNTE0LjUgTDgzNC4zLDUxNC41IEw2NTkuOCw1NzEuMiBMNjU5LjQsNTcyLjMgTDY1OS4yLDU3My4wIEw2NTguOSw1NzMuNiBMNjQ5LjcsNTkxLjdaTTU4Mi4zLDU5Ni40IEw1NTEuMSw2MDYuNSBMNDYwLjAsNjUyLjkgTDQ2NS4wLDY2OC4yIEw1NzMuNiw2MjMuMiBMNTgyLjMsNTk2LjRaTTI4NS45LDc0MS43IEwyODQuNyw3NDIuOCBMNDIyLjMsNjg1LjggTDQxNi44LDY3NS4wIEwyODUuOSw3NDEuN1oiIGZpbGw9InVybCgjbHQpIi8+PHBhdGggZD0iTTU1My4wLDY2NS43IEw3MzkuMyw3NDIuOCBMNzM4LjEsNzQxLjcgTDU3NC42LDY1OC4zIEw1NzMuNiw2NTguOSBMNTczLjAsNjU5LjIgTDU3Mi4zLDY1OS40IEw1NTMuMCw2NjUuN1pNNTAyLjEsNjIxLjQgTDQ3Mi45LDYwNi41IEwzNzUuNiw1NzQuOSBMMzY4LjMsNTg5LjIgTDQ3Ny4wLDYzNC4yIEw1MDIuMSw2MjEuNFpNMTg5LjcsNTE0LjUgTDE4OC4wLDUxNC41IEwzMjUuNyw1NzEuNSBMMzI5LjQsNTU5LjkgTDE4OS43LDUxNC41WiIgZmlsbD0idXJsKCNsdCkiLz48cGF0aCBkPSJNNDI3LjYsNTgyLjMgTDQxNy41LDU1MS4xIEwzNzEuMSw0NjAuMCBMMzU1LjgsNDY1LjAgTDQwMC44LDU3My42IEw0MjcuNiw1ODIuM1pNNDUxLjAsNjU5LjIgTDQ1MC40LDY1OC45IEw0MzIuMyw2NDkuNyBMNTA5LjUsODM2LjAgTDUwOS41LDgzNC4zIEw0NTIuOCw2NTkuOCBMNDUxLjcsNjU5LjQgTDQ1MS4wLDY1OS4yWk0yODEuMiwyODQuNyBMMzM4LjIsNDIyLjMgTDM0OS4wLDQxNi44IEwyODIuMywyODUuOSBMMjgxLjIsMjg0LjdaIiBmaWxsPSJ1cmwoI2x0KSIvPjxwYXRoIGQ9Ik00MDIuNiw1MDIuMSBMNDE3LjUsNDcyLjkgTDQ0OS4xLDM3NS42IEw0MzQuOCwzNjguMyBMMzg5LjgsNDc3LjAgTDQwMi42LDUwMi4xWk0zNjQuOCw1NzMuMCBMMzY0LjYsNTcyLjMgTDM1OC4zLDU1My4wIEwyODEuMiw3MzkuMyBMMjgyLjMsNzM4LjEgTDM2NS43LDU3NC42IEwzNjUuMSw1NzMuNiBMMzY0LjgsNTczLjBaTTUwOS41LDE4OC4wIEw0NTIuNSwzMjUuNyBMNDY0LjEsMzI5LjQgTDUwOS41LDE4OS43IEw1MDkuNSwxODguMFoiIGZpbGw9InVybCgjbHQpIi8+PHBhdGggZD0iTTQ0MS43LDQyNy42IEw0NzIuOSw0MTcuNSBMNTY0LjAsMzcxLjEgTDU1OS4wLDM1NS44IEw0NTAuNCw0MDAuOCBMNDQxLjcsNDI3LjZaTTM2NC44LDQ1MS4wIEwzNjUuMSw0NTAuNCBMMzc0LjMsNDMyLjMgTDE4OC4wLDUwOS41IEwxODkuNyw1MDkuNSBMMzY0LjIsNDUyLjggTDM2NC42LDQ1MS43IEwzNjQuOCw0NTEuMFpNNzM5LjMsMjgxLjIgTDYwMS43LDMzOC4yIEw2MDcuMiwzNDkuMCBMNzM4LjEsMjgyLjMgTDczOS4zLDI4MS4yWiIgZmlsbD0idXJsKCNsdCkiLz48cGF0aCBkPSJNNTIxLjksNDAyLjYgTDU1MS4xLDQxNy41IEw2NDguNCw0NDkuMSBMNjU1LjcsNDM0LjggTDU0Ny4wLDM4OS44IEw1MjEuOSw0MDIuNlpNNDUxLjAsMzY0LjggTDQ1MS43LDM2NC42IEw0NzEuMCwzNTguMyBMMjg0LjcsMjgxLjIgTDI4NS45LDI4Mi4zIEw0NDkuNCwzNjUuNyBMNDUwLjQsMzY1LjEgTDQ1MS4wLDM2NC44Wk04MzYuMCw1MDkuNSBMNjk4LjMsNDUyLjUgTDY5NC42LDQ2NC4xIEw4MzQuMyw1MDkuNSBMODM2LjAsNTA5LjVaIiBmaWxsPSJ1cmwoI2x0KSIvPjxwYXRoIGQ9Ik02MjMuMiw0NTAuNCBMNjY4LjIsNTU5LjAgTDY4My4yLDU1NC4xIEw2NTIuNiw0NTkuOSBMNjIzLjIsNDUwLjRaTTYxNi40LDM4Ny4wIEw1MTQuNSwxODYuOSBMNTE0LjUsMTg4LjAgTDU5MS43LDM3NC4zIEw2MTYuNCwzODcuMFpNNzQzLjYsNzQwLjEgTDY5Ni44LDU5Ni4xIEw2ODUuOCw2MDEuNyBMNzQyLjgsNzM5LjMgTDc0My42LDc0MC4xWiIgZmlsbD0idXJsKCNkaykiLz48cGF0aCBkPSJNNjc0LjMsNDk3LjQgTDc0My42LDI4My45IEw3NDIuOCwyODQuNyBMNjY1LjcsNDcxLjAgTDY3NC4zLDQ5Ny40Wk02MzQuMiw1NDcuMCBMNTg5LjIsNjU1LjcgTDYwMy4zLDY2Mi45IEw2NDguMiw1NzQuNiBMNjM0LjIsNTQ3LjBaTTUxNC41LDgzNy4xIEw1ODMuMyw3MDIuMSBMNTcxLjUsNjk4LjMgTDUxNC41LDgzNi4wIEw1MTQuNSw4MzcuMVoiIGZpbGw9InVybCgjZGspIi8+PHBhdGggZD0iTTYzNy4wLDYxNi40IEw4MzcuMSw1MTQuNSBMODM2LjAsNTE0LjUgTDY0OS43LDU5MS43IEw2MzcuMCw2MTYuNFpNNTczLjYsNjIzLjIgTDQ2NS4wLDY2OC4yIEw0NjkuOSw2ODMuMiBMNTY0LjEsNjUyLjYgTDU3My42LDYyMy4yWk0yODMuOSw3NDMuNiBMNDI3LjksNjk2LjggTDQyMi4zLDY4NS44IEwyODQuNyw3NDIuOCBMMjgzLjksNzQzLjZaIiBmaWxsPSJ1cmwoI2RrKSIvPjxwYXRoIGQ9Ik01MjYuNiw2NzQuMyBMNzQwLjEsNzQzLjYgTDczOS4zLDc0Mi44IEw1NTMuMCw2NjUuNyBMNTI2LjYsNjc0LjNaTTQ3Ny4wLDYzNC4yIEwzNjguMyw1ODkuMiBMMzYxLjEsNjAzLjMgTDQ0OS40LDY0OC4yIEw0NzcuMCw2MzQuMlpNMTg2LjksNTE0LjUgTDMyMS45LDU4My4zIEwzMjUuNyw1NzEuNSBMMTg4LjAsNTE0LjUgTDE4Ni45LDUxNC41WiIgZmlsbD0idXJsKCNkaykiLz48cGF0aCBkPSJNNDAwLjgsNTczLjYgTDM1NS44LDQ2NS4wIEwzNDAuOCw0NjkuOSBMMzcxLjQsNTY0LjEgTDQwMC44LDU3My42Wk00MDcuNiw2MzcuMCBMNTA5LjUsODM3LjEgTDUwOS41LDgzNi4wIEw0MzIuMyw2NDkuNyBMNDA3LjYsNjM3LjBaTTI4MC40LDI4My45IEwzMjcuMiw0MjcuOSBMMzM4LjIsNDIyLjMgTDI4MS4yLDI4NC43IEwyODAuNCwyODMuOVoiIGZpbGw9InVybCgjZGspIi8+PHBhdGggZD0iTTM4OS44LDQ3Ny4wIEw0MzQuOCwzNjguMyBMNDIwLjcsMzYxLjEgTDM3NS44LDQ0OS40IEwzODkuOCw0NzcuMFpNMzQ5LjcsNTI2LjYgTDI4MC40LDc0MC4xIEwyODEuMiw3MzkuMyBMMzU4LjMsNTUzLjAgTDM0OS43LDUyNi42Wk01MDkuNSwxODYuOSBMNDQwLjcsMzIxLjkgTDQ1Mi41LDMyNS43IEw1MDkuNSwxODguMCBMNTA5LjUsMTg2LjlaIiBmaWxsPSJ1cmwoI2RrKSIvPjxwYXRoIGQ9Ik00NTAuNCw0MDAuOCBMNTU5LjAsMzU1LjggTDU1NC4xLDM0MC44IEw0NTkuOSwzNzEuNCBMNDUwLjQsNDAwLjhaTTM4Ny4wLDQwNy42IEwxODYuOSw1MDkuNSBMMTg4LjAsNTA5LjUgTDM3NC4zLDQzMi4zIEwzODcuMCw0MDcuNlpNNzQwLjEsMjgwLjQgTDU5Ni4xLDMyNy4yIEw2MDEuNywzMzguMiBMNzM5LjMsMjgxLjIgTDc0MC4xLDI4MC40WiIgZmlsbD0idXJsKCNkaykiLz48cGF0aCBkPSJNNTQ3LjAsMzg5LjggTDY1NS43LDQzNC44IEw2NjIuOSw0MjAuNyBMNTc0LjYsMzc1LjggTDU0Ny4wLDM4OS44Wk00OTcuNCwzNDkuNyBMMjgzLjksMjgwLjQgTDI4NC43LDI4MS4yIEw0NzEuMCwzNTguMyBMNDk3LjQsMzQ5LjdaTTgzNy4xLDUwOS41IEw3MDIuMSw0NDAuNyBMNjk4LjMsNDUyLjUgTDgzNi4wLDUwOS41IEw4MzcuMSw1MDkuNVoiIGZpbGw9InVybCgjZGspIi8+PC9zdmc+" alt=""></i><b>Atria</b></a>
<div class="me"><div class="av">${esc(name[0].toUpperCase())}</div><div><b>${esc(name)}</b><span>${birth.d}.${pad(birth.m)}.${birth.y}${timeKnown ? ' · ' + timeS : ''}${P.city ? ' · ' + esc(P.city) : ''}</span></div></div>
<nav aria-label="Разделы">` + NAV.map(([g, items]) => (g ? `<div class="grp">${g}</div>` : '') + items.map(([h, t]) => `<a href="#${h}">${t}</a>`).join('')).join('') + `</nav><div class="foot">Atria · личная карта</div>`;
  const links = [...side.querySelectorAll('nav a')];

  // ---------- профиль ----------
  document.getElementById('pg-profile').innerHTML = `<header><div><p class="eyebrow">${esc(name)}</p><h1>Профиль</h1></div><div class="birth">${birthLine}</div></header>
<div class="pics"><figure class="pic"><a href="#matrix" data-big="m"><img src="${MSVG}" alt="Матрица судьбы"></a><figcaption>Матрица судьбы · нажми, чтобы открыть разбор</figcaption></figure>
<figure class="pic"><a href="#natal" data-big="n"><img src="${NSVG}" alt="Натальная карта"></a><figcaption>Натальная карта · нажми, чтобы открыть разбор</figcaption></figure></div>
<p class="ov-h">Разборы</p><div class="ov">${TABS.map(([k, nm, h, hd]) => `<a href="#${k}"><b>${nm}</b><span>${esc(hd)}</span><i>Открыть <svg viewBox="0 0 24 24" width="12" height="12" aria-hidden="true" style="display:inline-block;vertical-align:-1px"><path d="M9 6l6 6-6 6" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg></i></a>`).join('')}</div>
${!timeKnown ? '<p class="note">Время рождения не указано, поэтому нет домов, Асцендента, MC и глобуса. Всё остальное посчитано по дате.</p>' : ''}`;

  // ---------- разборы ----------
  const pgTab = document.getElementById('pg-tab');
  function showTab(k) {
    const t = TABS.find(x => x[0] === k);
    const pic = k === 'matrix' ? `<div class="pics one"><figure class="pic"><a href="javascript:void 0" data-big="m"><img src="${MSVG}" alt="Матрица судьбы"></a><figcaption>Матрица судьбы · нажми, чтобы открыть крупно</figcaption></figure></div>` : k === 'natal' ? `<div class="pics one"><figure class="pic"><a href="javascript:void 0" data-big="n"><img src="${NSVG}" alt="Натальная карта"></a><figcaption>Натальная карта · нажми, чтобы открыть крупно</figcaption></figure></div>` : '';
    pgTab.innerHTML = `<header><div><p class="eyebrow">Разбор</p><h1>${t[1]}</h1></div><div class="birth">${birthLine}</div></header>${pic}<div class="panel">${t[2]}</div>`;
  }
  // крупная картинка
  const lb = document.getElementById('lightbox');
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-big]'); if (!a) return;
    if (a.getAttribute('href') && a.getAttribute('href')[0] === '#') return;
    e.preventDefault(); lb.querySelector('img').src = a.dataset.big === 'm' ? MSVG : NSVG; lb.hidden = false;
  });
  lb.onclick = () => { lb.hidden = true; };
  addEventListener('keydown', e => { if (e.key === 'Escape') lb.hidden = true; });

  // ---------- мой год ----------
  let YEAR = null;
  function ensureYear() {
    if (YEAR) return YEAR;
    const now = new Date().getFullYear(), Y0 = now - 1, Y1 = now + 10;
    const F = FORECAST.build({ AS: ASTRO, M: MATRIX, D: DICT, natal: n, mx, birth, G, Y0, Y1, ARC: X.ARC, PERIOD: X.PERIOD, city: P.city });
    const pg = document.getElementById('pg-year');
    pg.querySelector('.sub').innerHTML = `январь ${Y0} – январь ${Y1 + 1} · натальная карта ${birth.d}.${pad(birth.m)}.${birth.y}${timeKnown ? ', ' + timeS : ''}${P.city ? ', ' + esc(P.city) : ''} · матрица судьбы`;
    pg.querySelector('.note').textContent = `Сверху — матрица: личный год (с ${birth.d} ${MONG[birth.m - 1]}) и возрастной аркан. Соляр — темы года от дня рождения до следующего. Прогноз — главное по астрологии на календарный год. Ниже шесть дорожек по темам жизни: работа, деньги, дом, любовь, учёба и документы, силы. Зелёный — благоприятно (что планировать), жёлтый — важные перемены, не обязательно плохие, оранжевый — напряжённо, красный — трудно. Под месяцами: переломы — медленные повороты на полгода–год, этап — тема, вокруг которой крутятся два-три года, точки — точные даты событий. Наведите на отрезок или точку, чтобы прочитать подробности.`;
    pg.querySelector('#ysel').innerHTML = '<option value="">Выбрать год</option>' + Array.from({ length: Y1 - Y0 + 1 }, (_, i) => `<option value="${Y0 + i}">${Y0 + i}</option>`).join('');
    const COLV = { good: 'var(--p-g)', bad: 'var(--p-r)', chg: 'var(--p-v)', mid: 'var(--p-y)' };
    const cards = [];
    for (const [yr, kind, ttl, txt] of F.FC) {
      const y = +yr;
      cards.push(`<div class="card"><div class="k">${y}</div><div class="v" style="color:${COLV[kind]}">${esc(ttl)}</div><p style="white-space:pre-line">${esc(txt)}</p></div>`);
      const N = MATRIX.personalYear(mx, y), age = F.AGE.find(r => r[0] <= `${y}-07-01` && r[1] >= `${y}-07-01`);
      cards.push(`<div class="card"><div class="k">С ${birth.d} ${MONG[birth.m - 1]} ${y}</div><div class="v" style="color:var(--matrix)">${X.ARC[N][0]}${age ? ' + ' + age[3] : ''}</div><p>Матрица: год ${N} — ${X.ARC[N][1]}.${age ? ` Возраст ${age[2]} — ${X.ARC[age[2]][1]}.` : ''}</p></div>`);
    }
    pg.querySelector('.summary').innerHTML = cards.join('');
    pg.querySelector('#svg').setAttribute('aria-label', `Шкала тяжести, удачи и перемен с ${Y0} по ${Y1} год`);
    YEAR = initYear(F);
    return YEAR;
  }

  // ---------- глобус ----------
  let GLOBE = null;
  function ensureGlobe() {
    if (GLOBE || !H) return;
    const KEY = { 'Солнце': 'sun', 'Луна': 'moon', 'Меркурий': 'mercury', 'Венера': 'venus', 'Марс': 'mars', 'Юпитер': 'jupiter', 'Сатурн': 'saturn', 'Уран': 'uranus', 'Нептун': 'neptune', 'Плутон': 'pluto' };
    const LINES = Object.keys(KEY).map(nm => ({ key: KEY[nm], name: nm, lines: {} }));
    const split = pts => { const out = []; let cur = []; for (let i = 0; i < pts.length; i++) { if (i && (Math.abs(pts[i][0] - pts[i - 1][0]) > 90 || Math.abs(pts[i][1] - pts[i - 1][1]) > 1.01)) { if (cur.length > 1) out.push(cur); cur = []; } cur.push(pts[i]); } if (cur.length > 1) out.push(cur); return out; };
    const FEAT = []; for (const nm of Object.keys(KEY)) for (const a of ['MC', 'IC', 'ASC', 'DSC']) FEAT.push({ key: KEY[nm], ang: a, c: split(acg[nm][a]) });
    // города на линиях Юпитера, Венеры, Меркурия (до ~100 км) и Солнца (до ~400 км)
    const KM = 111.2, dist = (c, pts) => { let best = 1e9; for (let i = 1; i < pts.length; i++) { const [x1, y1] = pts[i - 1], [x2, y2] = pts[i]; if (Math.abs(y1 - c[1]) > 5 && Math.abs(y2 - c[1]) > 5) continue; const dx = x2 - x1; if (Math.abs(dx) > 180) continue; const k = Math.cos(c[1] * Math.PI / 180); const ax = (c[0] - x1) * k, ay = c[1] - y1, bx = dx * k, by = y2 - y1, l = bx * bx + by * by; const t = l ? Math.max(0, Math.min(1, (ax * bx + ay * by) / l)) : 0; best = Math.min(best, Math.hypot(ax - t * bx, ay - t * by) * KM); } return best; };
    const LC = [];
    for (const [cn, la, lo] of X.CITIES) {
      let ok = false;
      for (const nm of ['Юпитер', 'Венера', 'Меркурий']) for (const a of ['MC', 'IC', 'ASC', 'DSC']) if (!ok && dist([lo, la], acg[nm][a]) <= 100) ok = true;
      for (const a of ['MC', 'IC', 'ASC', 'DSC']) if (!ok && dist([lo, la], acg['Солнце'][a]) <= 400) ok = true;
      if (ok) LC.push([cn, la, lo]);
    }
    const CITIES = [];
    if (hasGeo) CITIES.push([P.city || 'Место рождения', +P.lat, +P.lon]);
    const best = (T.placeTop || []).slice(0, 5);
    for (const c of X.CITIES) if (best.includes(c[0]) && !CITIES.some(x => x[0] === c[0])) CITIES.push([c[0], c[1], c[2]]);
    const pg = document.getElementById('pg-globe');
    pg.querySelector('.birth').innerHTML = birthLine;
    GLOBE = initGlobe({ LINES, FEAT, WORLD: ATRIA_WORLD, CITIES, LINE_CITIES: LC.filter(c => !CITIES.some(x => x[0] === c[0])), START: hasGeo ? [-(+P.lon), -Math.max(-40, Math.min(40, +P.lat * .6))] : [-60, -25] });
  }

  // ---------- навигация ----------
  const pages = { profile: 'pg-profile', year: 'pg-year', globe: 'pg-globe', tab: 'pg-tab' };
  function route() {
    let h = location.hash.slice(1) || 'profile';
    if (!['profile', 'year', 'globe'].includes(h) && !NAMES[h]) h = 'profile';
    if (h === 'globe' && !H) h = 'profile';
    const pg = NAMES[h] ? 'tab' : h;
    document.body.dataset.pg = pg === 'tab' ? 'profile' : pg;
    for (const k in pages) document.getElementById(pages[k]).hidden = k !== pg;
    links.forEach(a => a.getAttribute('href') === '#' + h ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    if (pg === 'tab') { showTab(h); document.title = NAMES[h] + ' · ' + name; }
    else document.title = ({ profile: 'Профиль', year: 'Мой год', globe: 'Глобус' })[pg] + ' · ' + name;
    if (pg === 'year') { const Y = ensureYear(); Y.showYear(Math.min(Math.max(new Date().getFullYear(), Y.Y0), Y.Y1)); }
    if (pg === 'globe') ensureGlobe();
    const cur = links.find(a => a.getAttribute('aria-current')); if (cur && matchMedia('(max-width:900px)').matches) cur.scrollIntoView({ block: 'nearest', inline: 'center' });
    window.scrollTo(0, 0);
  }
  addEventListener('hashchange', route); route();
})();
