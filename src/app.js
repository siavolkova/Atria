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
  side.innerHTML = `<a class="brand" href="#profile"><i>A</i><b>Atria</b></a>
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
    const F = FORECAST.build({ AS: ASTRO, M: MATRIX, D: DICT, natal: n, mx, birth, G, Y0, Y1, ARC: X.ARC, PERIOD: X.PERIOD });
    const pg = document.getElementById('pg-year');
    pg.querySelector('.sub').innerHTML = `январь ${Y0} – январь ${Y1 + 1} · натальная карта ${birth.d}.${pad(birth.m)}.${birth.y}${timeKnown ? ', ' + timeS : ''}${P.city ? ', ' + esc(P.city) : ''} · матрица судьбы`;
    pg.querySelector('.note').textContent = `Первая полоса — матрица, личный год (с ${birth.d} ${MONG[birth.m - 1]}, считается: ${mx.A} + ${mx.B} + сумма цифр года). Вторая — матрица, возрастной аркан с возрастной линии на картинке матрицы (у него свои даты). Наведите на полосу или нажмите на неё, чтобы прочитать подробное описание.`;
    pg.querySelector('#ysel').innerHTML = '<option value="">Выбрать год</option>' + Array.from({ length: Y1 - Y0 + 1 }, (_, i) => `<option value="${Y0 + i}">${Y0 + i}</option>`).join('');
    const COLV = { good: 'var(--luck)', bad: 'var(--heavy)', chg: 'var(--chg)', mid: 'var(--muted)' };
    const cards = [];
    for (const [a, b, kind, ttl, txt] of F.YROW) {
      const y = +a.slice(0, 4);
      cards.push(`<div class="card"><div class="k">${y}</div><div class="v" style="color:${COLV[kind]}">${ttl}</div><p>${esc(txt)}</p></div>`);
      const N = MATRIX.personalYear(mx, y), age = F.AGE.find(r => r[0] <= `${y}-07-01` && r[1] >= `${y}-07-01`);
      cards.push(`<div class="card"><div class="k">С ${birth.d} ${MONG[birth.m - 1]} ${y}</div><div class="v" style="color:var(--matrix)">${X.ARC[N][0]}${age ? ' + ' + age[3] : ''}</div><p>Матрица: год ${N} — ${X.ARC[N][1]}.${age ? ` Возраст ${age[2]} — ${X.ARC[age[2]][1]}.` : ''}</p></div>`);
    }
    pg.querySelector('.summary').innerHTML = cards.join('');
    pg.querySelector('#svg').setAttribute('aria-label', `Шкала тяжести, удачи и перемен с ${Y0} по ${Y1} год`);
    if (!H) { const lg = pg.querySelector('#legend').nextElementSibling; if (lg) lg.innerHTML = '<span><i class="sw" style="background:var(--now)"></i>окно работы</span><span><i class="sw" style="background:var(--home)"></i>окно дома</span><span><i class="sw" style="background:var(--love)"></i>окно любви</span>'; }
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
