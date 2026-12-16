// Atria — астрономическое ядро: планеты, узел, Хирон, дома Плацидуса, вертекс, линии астрокартографии.
// Работает в браузере (глобальный Astronomy) и в node (require).
var ASTRO = (function (A, CHIRON) {
  const D2R = Math.PI / 180, R2D = 180 / Math.PI;
  const norm = x => ((x % 360) + 360) % 360;
  const sd = (a, b) => ((a - b + 540) % 360) - 180; // знаковая разница a-b в (-180,180]
  const PLAN = [['Солнце', 'Sun'], ['Луна', 'Moon'], ['Меркурий', 'Mercury'], ['Венера', 'Venus'], ['Марс', 'Mars'],
    ['Юпитер', 'Jupiter'], ['Сатурн', 'Saturn'], ['Уран', 'Uranus'], ['Нептун', 'Neptune'], ['Плутон', 'Pluto']];
  const jdOf = date => A.MakeTime(date).ut + 2451545.0;

  function bodyLon(body, date) {
    return norm(A.Ecliptic(A.GeoVector(A.Body[body], date, true)).elon);
  }
  // истинный узел Луны (приближение Мееуса + периодические члены, точность ~0.05°)
  function trueNode(date) {
    const T = (jdOf(date) - 2451545.0) / 36525;
    const Om = 125.04452 - 1934.136261 * T + 0.0020708 * T * T + T * T * T / 450000;
    const D = (297.8501921 + 445267.1114034 * T) * D2R, M = (357.5291092 + 35999.0502909 * T) * D2R;
    const Mp = (134.9633964 + 477198.8675055 * T) * D2R, F = (93.2720950 + 483202.0175233 * T) * D2R;
    return norm(Om - 1.4979 * Math.sin(2 * (D - F)) - 0.1500 * Math.sin(M) - 0.1226 * Math.sin(2 * D)
      + 0.1176 * Math.sin(2 * F) - 0.0801 * Math.sin(2 * (Mp - F)));
  }
  // Хирон: таблица каждые 10 дней 1900–2100 (по Swiss Ephemeris), линейная интерполяция
  let CH = null;
  function chiron(date) {
    if (!CH) {
      const a = CHIRON.alpha, n = CHIRON.data.length / 2, v = new Float64Array(n), B = a.length;
      for (let i = 0; i < n; i++) v[i] = (a.indexOf(CHIRON.data[2 * i]) * B + a.indexOf(CHIRON.data[2 * i + 1])) / 20;
      CH = v;
    }
    const x = (jdOf(date) - CHIRON.jd0) / CHIRON.step; let i = Math.floor(x);
    if (i < 0) i = 0; if (i > CH.length - 2) i = CH.length - 2;
    const f = x - i, a = CH[i], b = CH[i + 1];
    return norm(a + sd(b, a) * f);
  }
  function lonOf(name, date) {
    if (name === 'Узел') return trueNode(date);
    if (name === 'Хирон') return chiron(date);
    const p = PLAN.find(p => p[0] === name); return bodyLon(p[1], date);
  }
  function speed(name, date) {
    const d1 = new Date(date.getTime() - 864e5), d2 = new Date(date.getTime() + 864e5);
    return sd(lonOf(name, d2), lonOf(name, d1)) / 2;
  }
  function obliq(date) { return A.e_tilt(A.MakeTime(date)).tobl; }
  function ramcOf(date, lonE) { return norm(A.SiderealTime(date) * 15 + lonE); }

  // точка эклиптики по прямому восхождению
  const raToLon = (ra, eps) => norm(Math.atan2(Math.sin(ra * D2R), Math.cos(ra * D2R) * Math.cos(eps * D2R)) * R2D);
  function ascOf(ramc, lat, eps) {
    const r = ramc * D2R, e = eps * D2R, f = lat * D2R;
    return norm(Math.atan2(Math.cos(r), -(Math.sin(r) * Math.cos(e) + Math.tan(f) * Math.sin(e))) * R2D);
  }
  function placidus(ramc, lat, eps) {
    const mc = raToLon(ramc, eps), asc = ascOf(ramc, lat, eps);
    const e = eps * D2R, tf = Math.tan(lat * D2R);
    const cusp = (frac, below) => {
      // frac — доля полудуги; below — ниже горизонта (дома 2,3)
      let ra = ramc + (below ? 180 - 90 * frac * 2 : 90 * frac * 2) * 0; // начальное приближение
      let lam = below ? norm(asc + 30 * (below === 2 ? 1 : 2)) : norm(mc + 30 * (frac === 1 / 3 ? 1 : 2));
      for (let k = 0; k < 60; k++) {
        const dec = Math.asin(Math.sin(e) * Math.sin(lam * D2R));
        let x = tf * Math.tan(dec); x = Math.max(-1, Math.min(1, x));
        const ad = Math.asin(x) * R2D; // восходящая разность
        let target;
        if (!below) target = ramc + frac * (90 + ad);
        else target = ramc + 180 - frac * (90 - ad);
        const nl = raToLon(norm(target), eps);
        if (Math.abs(sd(nl, lam)) < 1e-7) { lam = nl; break; }
        lam = nl;
      }
      return lam;
    };
    const c11 = cusp(1 / 3, 0), c12 = cusp(2 / 3, 0), c3 = cusp(1 / 3, 3), c2 = cusp(2 / 3, 2);
    const c = [asc, c2, c3, norm(mc + 180), norm(c11 + 180), norm(c12 + 180), norm(asc + 180), norm(c2 + 180), norm(c3 + 180), mc, c11, c12];
    return c;
  }
  function vertexOf(ramc, lat, eps) {
    // асцендент для ко-широты на противоположном меридиане
    return ascOf(norm(ramc + 180), lat >= 0 ? 90 - lat : -90 - lat, eps);
  }

  // натальная карта: local = {y,m,d,hh,mi}, tz — смещение в часах, lat/lon
  function natal(b) {
    const date = new Date(Date.UTC(b.y, b.m - 1, b.d, b.hh, b.mi) - b.tz * 3600e3);
    const me = {}, sp = {};
    for (const [n] of PLAN) { me[n] = bodyLon(PLAN.find(p => p[0] === n)[1], date); sp[n] = speed(n, date); }
    me['Узел'] = trueNode(date); me['Хирон'] = chiron(date); sp['Хирон'] = speed('Хирон', date);
    const eps = obliq(date);
    const out = { date, me, sp, eps, hasHouses: false };
    if (b.timeKnown !== false && b.lat != null && Math.abs(b.lat) < 66.5) {
      const ramc = ramcOf(date, b.lon), cusps = placidus(ramc, b.lat, eps);
      me['Асц'] = cusps[0]; me['Дсц'] = cusps[6]; me['MC'] = cusps[9]; me['IC'] = cusps[3];
      me['Вертекс'] = norm(vertexOf(ramc, b.lat, eps) + 180);
      out.cusps = cusps; out.ramc = ramc; out.hasHouses = true;
      // Парс Фортуны: днём Асц + Луна − Солнце, ночью Асц + Солнце − Луна
      const day = ((me['Солнце'] - cusps[0] + 360) % 360) > 180; // Солнце над горизонтом (дома 7–12)
      out.day = day;
      me['Фортуна'] = norm(day ? cusps[0] + me['Луна'] - me['Солнце'] : cusps[0] + me['Солнце'] - me['Луна']);
    }
    return out;
  }
  function houseOf(lon, cusps) {
    for (let i = 0; i < 12; i++) { const a = cusps[i], b = cusps[(i + 1) % 12]; if (((lon - a + 360) % 360) < ((b - a + 360) % 360)) return i + 1; }
    return 12;
  }
  // экваториальные координаты планеты (для астрокартографии)
  function equ(name, date) {
    if (name === 'Хирон' || name === 'Узел') return null;
    const p = PLAN.find(p => p[0] === name);
    const v = A.Equator(A.Body[p[1]], date, new A.Observer(0, 0, 0), true, true);
    return { ra: v.ra * 15, dec: v.dec };
  }
  // линии ASC/DSC/MC/IC: массивы [lon,lat]
  function acgLines(date) {
    const gst = A.SiderealTime(date) * 15, res = {};
    for (const [n] of PLAN) {
      const q = equ(n, date), mcLon = ((q.ra - gst + 540) % 360) - 180, icLon = ((mcLon + 360) % 360) - 180;
      const L = { MC: [], IC: [], ASC: [], DSC: [] };
      for (let la = -80; la <= 80; la += 0.5) { L.MC.push([+mcLon.toFixed(2), la]); L.IC.push([+icLon.toFixed(2), la]); }
      for (let la = -80; la <= 80; la += 0.5) {
        const x = -Math.tan(la * D2R) * Math.tan(q.dec * D2R); if (Math.abs(x) > 1) continue;
        const H = Math.acos(x) * R2D;
        const wrap = v => ((v + 540) % 360) - 180;
        L.ASC.push([+wrap(mcLon - H).toFixed(2), la]); L.DSC.push([+wrap(mcLon + H).toFixed(2), la]);
      }
      res[n] = L;
    }
    return res;
  }
  // сидерический зодиак, айанамса Лахири (приближение)
  function lahiri(date) { const T = (jdOf(date) - 2451545.0) / 365.25; return 23.853 + T * 50.2788 / 3600; }

  return { norm, sd, PLAN, jdOf, lonOf, speed, natal, houseOf, placidus, ascOf, obliq, ramcOf, trueNode, chiron, acgLines, lahiri, equ, A };
})(typeof Astronomy !== 'undefined' ? Astronomy : require('astronomy-engine'),
   typeof CHIRON_DATA !== 'undefined' ? CHIRON_DATA : require('../data/chiron.json'));
if (typeof module !== 'undefined') module.exports = ASTRO;
