// Atria — прогноз: кривые, события, окна, полосы матрицы, описания лет.
var FORECAST = (function () {
  function build(ctx) {
    const { AS, M, D, natal: n, mx, birth, G, Y0, Y1 } = ctx;
    const me = n.me, sd = AS.sd, DAY = 864e5;
    const T0 = Date.UTC(Y0, 0, 1), T1 = Date.UTC(Y1 + 1, 1, 1), ND = Math.round((T1 - T0) / DAY) + 1;
    const iso = t => new Date(t).toISOString().slice(0, 10);
    const TR = ['Юпитер', 'Сатурн', 'Уран', 'Нептун', 'Плутон', 'Узел', 'Хирон'];
    const L = {}; for (const p of TR) L[p] = new Float64Array(ND);
    for (let i = 0; i < ND; i++) { const dt = new Date(T0 + i * DAY + 12 * 3600e3); for (const p of TR) L[p][i] = AS.lonOf(p, dt); }
    const H = n.hasHouses;
    const C = D.CASES, AREA = k => G(D.AREA[k] || '');
    const ARC = k => ctx.ARC[k];

    // ---------- кривые ----------
    const TG = H ? [['Солнце', 1], ['Луна', 1], ['Асц', 1], ['MC', 1], ['Венера', .85], ['Марс', .85], ['Дсц', .8], ['IC', .8], ['Меркурий', .7]]
                 : [['Солнце', 1], ['Луна', .9], ['Венера', .85], ['Марс', .85], ['Меркурий', .7]];
    const bump = (o, M) => o >= M ? 0 : .5 * (1 + Math.cos(Math.PI * o / M));
    const orbTo = (lon, tgt, a) => Math.min(Math.abs(Math.abs(sd(lon, tgt)) - a));
    const curve = new Array(ND);
    const comb = arr => { let mx = 0, sm = 0; for (const x of arr) { sm += x; if (x > mx) mx = x; } return Math.min(1, .88 * mx + .08 * (sm - mx)); };
    // затмения
    const ECL = [];
    try {
      let s = AS.A.SearchGlobalSolarEclipse(new Date(T0 - 40 * DAY));
      while (s.peak.date.getTime() < T1) { ECL.push({ t: s.peak.date.getTime(), sol: 1, lon: AS.lonOf('Солнце', s.peak.date) }); s = AS.A.NextGlobalSolarEclipse(s.peak); }
      let l = AS.A.SearchLunarEclipse(new Date(T0 - 40 * DAY));
      while (l.peak.date.getTime() < T1) { if (l.kind !== 'penumbral') ECL.push({ t: l.peak.date.getTime(), sol: 0, lon: AS.norm(AS.lonOf('Солнце', l.peak.date) + 180) }); l = AS.A.NextLunarEclipse(l.peak); }
    } catch (e) { }
    const eclHits = [];
    const ECLT = H ? ['Солнце', 'Луна', 'Венера', 'Марс', 'Юпитер', 'Сатурн', 'Асц', 'Дсц', 'MC', 'IC'] : ['Солнце', 'Луна', 'Венера', 'Марс', 'Юпитер', 'Сатурн'];
    for (const e of ECL) for (const t of ECLT) { const o = Math.abs(sd(e.lon, me[t])); if (o <= 3) eclHits.push({ ...e, tgt: t, o }); }
    for (let i = 0; i < ND; i++) {
      const j = L['Юпитер'][i], s = L['Сатурн'][i], u = L['Уран'][i], ne = L['Нептун'][i], pl = L['Плутон'][i];
      const sa = [], nn = [], pp = [], lu = [], ch = [];
      for (const [t, w] of TG) {
        const x = me[t];
        sa.push(w * Math.max(bump(orbTo(s, x, 0), 3.5), bump(orbTo(s, x, 90), 3.5), bump(orbTo(s, x, 180), 3.5)));
        nn.push(w * Math.max(bump(orbTo(ne, x, 0), 2.5), bump(orbTo(ne, x, 90), 2.5), bump(orbTo(ne, x, 180), 2.5)));
        pp.push(w * Math.max(bump(orbTo(pl, x, 0), 2.5), bump(orbTo(pl, x, 90), 2.5), bump(orbTo(pl, x, 180), 2.5)));
        lu.push(w * Math.max(bump(orbTo(j, x, 0), 4), bump(orbTo(j, x, 120), 4), .8 * bump(orbTo(j, x, 60), 3), .45 * bump(orbTo(j, x, 90), 3), .45 * bump(orbTo(j, x, 180), 3)));
        lu.push(.45 * w * Math.max(bump(orbTo(s, x, 120), 2), bump(orbTo(u, x, 120), 2), bump(orbTo(ne, x, 120), 2), bump(orbTo(pl, x, 120), 2), .8 * bump(orbTo(s, x, 60), 2)));
        ch.push(w * Math.max(bump(orbTo(u, x, 0), 2.5), bump(orbTo(u, x, 90), 2.5), bump(orbTo(u, x, 180), 2.5)));
      }
      sa.push(.6 * bump(orbTo(s, me['Сатурн'], 0), 3));
      const t = T0 + i * DAY;
      for (const e of eclHits) { const dd = Math.abs(t - e.t) / DAY; if (dd < 40) ch.push(.55 * (1 - dd / 40) * (1 - e.o / 4)); }
      curve[i] = [iso(t), +comb(sa).toFixed(3), +comb(nn).toFixed(3), +comb(pp).toFixed(3), +comb(lu).toFixed(3), +comb(ch).toFixed(3)];
    }

    // ---------- точные аспекты ----------
    const ASPN = { 0: 'на', 60: 'в секстиле к', 90: 'в квадрате к', 120: 'в трине к', 180: 'напротив' };
    const title = (p, t, a) => {
      if (p === t && a === 0) return 'Возвращение ' + C[p][2];
      if (a === 0) return p + ' на ' + C[t][0];
      if (a === 180) return p + ' напротив ' + C[t][2];
      return p + ' ' + ASPN[a] + ' ' + C[t][1];
    };
    const soft = a => a === 60 || a === 120;
    function kindMean(p, t, a) {
      const ar = AREA(t);
      if (p === t && a === 0) return p === 'Сатурн' ? ['mid', 'взросление и итоги — ' + ar] : ['good', 'новый цикл роста — ' + ar];
      switch (p) {
        case 'Юпитер': return ['good', (a === 90 || a === 180 ? 'рост, но с перебором: обещаний больше, чем дел' : 'удача и рост') + ' — ' + ar];
        case 'Сатурн': return soft(a) ? ['good', 'опора — ' + ar] : ['bad', 'давление, проверка, ответственность — ' + ar];
        case 'Уран': return soft(a) ? ['good', 'свежесть, новые возможности — ' + ar] : ['chg', 'резкие перемены, встряска — ' + ar];
        case 'Нептун': return soft(a) ? ['good', 'вдохновение, интуиция — ' + ar] : ['bad', 'туман, идеализация, путаница — ' + ar];
        case 'Плутон': return soft(a) ? ['good', 'глубокие перемены к лучшему — ' + ar] : ['bad', 'кризис и перестройка — ' + ar];
        case 'Узел': return ['mid', 'поворот — ' + ar];
        case 'Хирон': return ['mid', 'больная тема поднимается, есть шанс её вылечить — ' + ar];
      }
    }
    const NT = ['Солнце', 'Луна', 'Меркурий', 'Венера', 'Марс', 'Юпитер', 'Сатурн', 'Уран', 'Нептун', 'Плутон', 'Хирон'].concat(H ? ['Асц', 'Дсц', 'MC', 'IC', 'Вертекс'] : []);
    const OUT = ['Уран', 'Нептун', 'Плутон'];
    const RULES = [];
    for (const p of ['Юпитер', 'Сатурн', 'Уран', 'Нептун', 'Плутон']) for (const t of NT) for (const a of [0, 60, 90, 120, 180]) {
      if (OUT.includes(p) && OUT.includes(t)) continue;
      if (['Дсц', 'IC', 'Вертекс'].includes(t) && a !== 0 && !(p === 'Юпитер' && a === 120)) continue;
      if (t === 'Хирон' && !(a === 0 || a === 180 || (p === 'Юпитер' && a === 120))) continue;
      if (OUT.includes(p) && t === 'Меркурий' && a !== 0) continue;
      if (p === t && a !== 0 && a !== 180 && a !== 90) continue;
      if (['Асц', 'MC'].includes(t) && a === 180) continue;
      if (p === 'Юпитер') {
        if ((OUT.includes(t) || t === 'Хирон') && a !== 0) continue;
        if (t === 'Хирон') continue;
        if ((a === 90 || a === 180) && !['Солнце', 'Луна', 'Асц', 'MC'].includes(t)) continue;
        if (a === 60 && !['Солнце', 'Луна', 'Венера', 'Асц', 'MC'].includes(t)) continue;
      }
      RULES.push([p, t, a]);
    }
    if (H) for (const t of ['Солнце', 'Луна', 'Венера', 'Асц', 'Дсц', 'MC', 'IC']) RULES.push(['Узел', t, 0]);
    for (const t of ['Солнце', 'Луна', 'Венера'].concat(H ? ['Асц', 'MC'] : [])) RULES.push(['Хирон', t, 0]);
    const EV = [];
    for (const [p, t, a] of RULES) {
      const targets = a === 0 || a === 180 ? [AS.norm(me[t] + a)] : [AS.norm(me[t] + a), AS.norm(me[t] - a)];
      for (const tg of targets) {
        let last = -1e9;
        for (let i = 0; i < ND - 1; i++) {
          const d1 = sd(L[p][i], tg), d2 = sd(L[p][i + 1], tg);
          if (Math.abs(d1) < 2 && Math.abs(d2) < 2 && (d1 === 0 || d1 * d2 < 0)) {
            const k = Math.abs(d1) <= Math.abs(d2) ? i : i + 1;
            if (k - last < 10) continue; last = k;
            const [kind, mean] = kindMean(p, t, a);
            EV.push({ i: k, d: curve[k][0], kind, title: title(p, t, a), mean, p, t, a });
          }
        }
      }
    }
    // вход Юпитера и Сатурна в дома
    if (H) for (const p of ['Юпитер', 'Сатурн']) {
      const seen = {};
      for (let i = 0; i < ND - 1; i++) {
        const h1 = AS.houseOf(L[p][i], n.cusps), h2 = AS.houseOf(L[p][i + 1], n.cusps);
        if (h1 !== h2 && sd(L[p][i + 1], L[p][i]) > 0 && h2 === (h1 % 12) + 1) {
          if (seen[h2] && i - seen[h2] < 400) continue; seen[h2] = i;
          const hm = D.HOUSES[h2];
          EV.push({ i: i + 1, d: curve[i + 1][0], kind: p === 'Юпитер' ? 'good' : 'mid', title: `${p} входит в ${h2}-й дом`, mean: (p === 'Юпитер' ? 'удача и рост — ' : 'ответственность и уроки — ') + G(hm), p, t: 'дом', a: -1 });
        }
      }
    }
    for (const e of eclHits) {
      const i = Math.round((e.t - T0) / DAY); if (i < 0 || i >= ND) continue;
      EV.push({ i, d: curve[i][0], kind: 'mid', title: (e.sol ? 'Солнечное' : 'Лунное') + ' затмение на ' + C[e.tgt][0], mean: (e.sol ? 'новое начало — ' : 'развязка, завершение — ') + AREA(e.tgt) + '; действует несколько месяцев', p: 'затмение', t: e.tgt, a: 0 });
    }
    // матрица: личные годы и возраст
    const bday = y => Date.UTC(y, birth.m - 1, Math.min(birth.d, 28 + (birth.m === 2 ? 0 : 3)));
    const BANDS = [], AGE = [];
    for (let y = Y0 - 1; y <= Y1 + 1; y++) {
      const a = bday(y), b = bday(y + 1); if (b < T0 || a > T1) continue;
      const N = M.personalYear(mx, y), [nm, plus] = ARC(N);
      BANDS.push([iso(Math.max(a, T0)), iso(Math.min(b, T1)), `год ${N} · ${nm}`, .6, 'var(--line)', `Личный год ${N} — ${nm}\n\n${G(ctx.PERIOD[N])}`]);
      if (a >= T0 && a <= T1) { const i = Math.round((a - T0) / DAY); EV.push({ i, d: iso(a), kind: 'matrix', title: `Матрица: год ${N} (${nm})`, mean: plus, p: 'матрица', t: 'год', a: 0 }); }
    }
    const bt = Date.UTC(birth.y, birth.m - 1, birth.d), YR = 365.2425 * DAY;
    const ages = mx.ages.concat(mx.ages.map(([a, v]) => [a + 80, v]));
    for (let k = 0; k < ages.length - 1; k++) {
      const a = bt + ages[k][0] * YR, b = bt + ages[k + 1][0] * YR; if (b < T0 || a > T1) continue;
      const N = ages[k][1], [nm, plus] = ARC(N), f = t => { const x = new Date(t); return `${x.getUTCDate()}.${String(x.getUTCMonth() + 1).padStart(2, '0')}.${x.getUTCFullYear()}`; };
      AGE.push([iso(Math.max(a, T0)), iso(Math.min(b, T1)), N, nm, `Возраст — ${nm} (${N})\nс ${f(a)} по ${f(b)}\n\n${G(ctx.PERIOD[N])}`]);
      if (a >= T0 && a <= T1 && ages[k - 1] && ages[k - 1][1] !== N) { const i = Math.round((a - T0) / DAY); EV.push({ i, d: iso(a), kind: 'matrix', title: `Матрица: возраст — ${nm} (${N})`, mean: plus, p: 'матрица', t: 'возраст', a: 0 }); }
    }
    EV.sort((x, y) => x.d < y.d ? -1 : x.d > y.d ? 1 : 0);
    const EVENTS = EV.map(e => [e.d, e.kind, e.title, e.mean]);

    // ---------- окна ----------
    const WIN = { work: [], home: [], love: [] };
    const conds = { work: [], home: [], love: [] };
    const near = (x, tg, a, orb) => Math.abs(Math.abs(sd(x, tg)) - a) <= orb;
    const rulerOf = h => D.RULER[Math.floor(n.cusps[h - 1] / 30)];
    const addAsp = (k, t, onL, supL) => { conds[k].push(i => { const j = L['Юпитер'][i]; if (near(j, me[t], 0, 2.5)) return ['Юпитер на ' + onL, 2]; if (near(j, me[t], 120, 2.5)) return ['Юпитер поддерживает ' + (supL || onL), 1]; return null; }); };
    if (H) {
      addAsp('work', 'MC', 'MC (точке карьеры)', 'MC (точку карьеры)'); addAsp('home', 'IC', 'IC (точке дома)', 'IC (точку дома)'); addAsp('love', 'Дсц', 'Десценденте (точке партнёра)', 'Десцендент (точку партнёра)');
      conds.work.push(i => near(L['Юпитер'][i], me['MC'], 60, 2) ? ['Юпитер слегка поддерживает MC', 1] : null);
      conds.work.push(i => near(L['Сатурн'][i], me['MC'], 120, 2) || near(L['Сатурн'][i], me['MC'], 60, 2) ? ['Сатурн поддерживает карьеру: стабильное место', 1] : null);
      for (const [k, h, nm] of [['work', 10, 'карьеры'], ['home', 4, 'дома'], ['love', 7, 'партнёрства']]) {
        const r = rulerOf(h); conds[k].push(i => near(L['Юпитер'][i], me[r], 0, 2) ? [`Юпитер на хозяине ${nm} (${r})`, 1] : null);
      }
      conds.love.push(i => near(L['Юпитер'][i], me['Вертекс'], 0, 2) ? ['Юпитер на Вертексе (судьбоносные встречи)', 1] : null);
    }
    addAsp('work', 'Солнце', 'Солнце'); addAsp('home', 'Луна', 'Луне', 'Луну'); addAsp('love', 'Венера', 'Венере', 'Венеру');
    const boost = { work: 10, home: 4, love: 7 };
    for (const k of ['work', 'home', 'love']) {
      let cur = null;
      const flush = () => { if (cur && cur.b - cur.a >= 3) WIN[k].push([curve[cur.a][0], curve[cur.b][0], cur.best ? 1 : 0, [...cur.why]]); cur = null; };
      for (let i = 0; i < ND; i++) {
        const hits = conds[k].map(f => f(i)).filter(Boolean);
        if (hits.length) {
          if (cur && i - cur.b > 5) flush();
          if (!cur) cur = { a: i, b: i, why: new Set(), best: false, sc: 0 };
          cur.b = i; hits.forEach(([w, s]) => { cur.why.add(w); if (s >= 2) cur.best = true; });
          if (H && AS.houseOf(L['Юпитер'][i], n.cusps) === boost[k]) cur.why.add(`Юпитер в ${boost[k]}-м доме (${G(D.HOUSES[boost[k]].split(',')[0])})`);
          if (cur.why.size >= 3) cur.best = true;
        }
      }
      flush();
    }
    // ---------- лучшие и тяжёлые дни ----------
    const KEYT = ['Солнце', 'Луна', 'Венера', 'Асц', 'MC', 'Дсц', 'IC', 'Юпитер', 'Вертекс'];
    const DOTS = [], BADS = [];
    for (const e of EV) {
      if (e.p === 'Юпитер' && [0, 60, 120].includes(e.a) && KEYT.includes(e.t)) DOTS.push([e.d, e.title, curve[e.i][4], curve[e.i][1] > .5 ? 1 : 0]);
      if (['Сатурн', 'Нептун', 'Плутон'].includes(e.p) && [0, 90, 180].includes(e.a) && ['Солнце', 'Луна', 'Венера', 'Марс', 'Асц', 'MC', 'Сатурн'].includes(e.t)) BADS.push([e.d, e.title, curve[e.i][{ 'Сатурн': 1, 'Нептун': 2, 'Плутон': 3 }[e.p]], e.p]);
    }
    // ---------- описания лет ----------
    const MONG = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
    const ruD = s => `${+s.slice(8)} ${MONG[+s.slice(5, 7) - 1]}`;
    const W8 = e => ({ 'Юпитер': 3, 'Сатурн': 4, 'Уран': 3.5, 'Нептун': 3, 'Плутон': 4, 'Узел': 2, 'Хирон': 1.5, 'затмение': 2, 'матрица': 0 }[e.p] || 1) * ({ 'Солнце': 1.2, 'Луна': 1.1, 'Асц': 1.2, 'MC': 1.2, 'Дсц': 1, 'IC': 1, 'Венера': 1 }[e.t] || .7) * (e.a === 0 ? 1.3 : e.a === -1 ? .6 : 1);
    const YROW = [];
    for (let y = Y0; y <= Y1; y++) {
      const i0 = Math.round((Date.UTC(y, 0, 1) - T0) / DAY), i1 = Math.min(ND - 1, Math.round((Date.UTC(y + 1, 0, 1) - T0) / DAY));
      const avg = [0, 0, 0, 0, 0, 0]; for (let i = i0; i < i1; i++) for (let k = 1; k <= 5; k++) avg[k] += curve[i][k] * curve[i][k] / (i1 - i0);
      const hv = 1.3 * Math.max(avg[1], avg[2], avg[3]), lu = avg[4], ch = .9 * avg[5];
      if (ctx.debug) console.log(y, avg.map(v => v.toFixed(3)).join(' '));
      let kind, ttl;
      if (Math.max(hv, lu, ch) < .03) { kind = 'mid'; ttl = 'Тихий год'; }
      else if (lu > hv * 1.25 && lu >= ch) { kind = 'good'; ttl = ch > .06 ? 'Рост и перемены' : 'Рост и удача'; }
      else if (ch > hv && ch > lu) { kind = 'chg'; ttl = 'Перемены и встряска'; }
      else { kind = 'bad'; ttl = avg[1] >= avg[2] && avg[1] >= avg[3] ? (lu > hv * .7 ? 'Рост через усилие' : 'Нагрузка и проверка') : avg[2] >= avg[3] ? 'Туман и поиск' : 'Глубокая перестройка'; }
      const evs = EV.filter(e => e.d.startsWith(String(y)) && e.p !== 'матрица').sort((a, b) => W8(b) - W8(a));
      const pick = [], used = new Set();
      for (const e of evs) { if (used.has(e.title)) continue; used.add(e.title); pick.push(e); if (pick.length === 3) break; }
      pick.sort((a, b) => a.d < b.d ? -1 : 1);
      const txt = pick.length ? pick.map(e => `${e.title} (${ruD(e.d)}) — ${e.mean.split(' — ')[0]}`).join('. ') + '.' : 'Крупных транзитов к личным точкам мало — год проходит ровно.';
      YROW.push([`${y}-01-01`, `${y + 1}-01-01`, kind, ttl, txt]);
    }
    return { DATA: { curve }, EVENTS, WIN, DOTS, BADS, BANDS, AGE, YROW, T0: iso(T0), T1: iso(T1), Y0, Y1 };
  }
  return { build };
})();
if (typeof module !== 'undefined') module.exports = FORECAST;
