// Atria — картинка натальной карты (SVG, тёмная тема)
var WHEEL = (function () {
  const GL = { 'Солнце': '☉', 'Луна': '☽', 'Меркурий': '☿', 'Венера': '♀', 'Марс': '♂', 'Юпитер': '♃', 'Сатурн': '♄', 'Уран': '♅', 'Нептун': '♆', 'Плутон': '♇', 'Узел': '☊', 'Хирон': '⚷' };
  const SG = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];
  const EL = ['#ff6b5e', '#2FA06A', '#E58A2E', '#5B6BE8'];
  const sd = (a, b) => ((a - b + 540) % 360) - 180;
  function svg(n) {
    const cx = 500, cy = 500, f = v => v.toFixed(1), me = n.me;
    const asc = n.hasHouses ? me['Асц'] : 0; // левый край — Асцендент
    const pt = (lon, r) => { const a = (180 + (lon - asc)) * Math.PI / 180; return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; };
    const P = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" font-family="Onest, DejaVu Sans, sans-serif"><rect width="100%" height="100%" fill="#0B0C12"/>`];
    for (const r of [470, 420, 370]) P.push(`<circle cx="500" cy="500" r="${r}" fill="#1A1B25" stroke="#2A2C3A"/>`);
    P.push(`<circle cx="500" cy="500" r="190" fill="#0B0C12" stroke="#2A2C3A"/>`);
    for (let s = 0; s < 12; s++) {
      const [x1, y1] = pt(s * 30, 470), [x2, y2] = pt(s * 30, 420); P.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#2A2C3A"/>`);
      const [tx, ty] = pt(s * 30 + 15, 445); P.push(`<text x="${f(tx)}" y="${f(ty)}" font-size="28" fill="${EL[s % 4]}" text-anchor="middle" dominant-baseline="central">${SG[s]}︎</text>`);
      for (let d = 5; d < 30; d += 5) { const [a1, b1] = pt(s * 30 + d, 420), [a2, b2] = pt(s * 30 + d, d % 10 ? 413 : 408); P.push(`<line x1="${f(a1)}" y1="${f(b1)}" x2="${f(a2)}" y2="${f(b2)}" stroke="#2A2C3A"/>`); }
    }
    if (n.hasHouses) {
      n.cusps.forEach((c, i) => {
        const ang = [0, 3, 6, 9].includes(i);
        const [x1, y1] = pt(c, ang ? 370 : 370), [x2, y2] = pt(c, 190);
        P.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${ang ? '#8D93A5' : '#22232F'}" stroke-width="${ang ? 2.2 : 1}"/>`);
        const nx = n.cusps[(i + 1) % 12], mid = c + ((nx - c + 360) % 360) / 2, [tx, ty] = pt(mid, 205);
        P.push(`<text x="${f(tx)}" y="${f(ty)}" font-size="14" fill="#8D93A5" text-anchor="middle" dominant-baseline="central">${i + 1}</text>`);
      });
      for (const [k, lon] of [['AC', me['Асц']], ['DC', me['Дсц']], ['MC', me['MC']], ['IC', me['IC']]]) { const [tx, ty] = pt(lon, 486); P.push(`<text x="${f(tx)}" y="${f(ty)}" font-size="16" fill="#7A8CF0" text-anchor="middle" dominant-baseline="central">${k}</text>`); }
    }
    // планеты с раздвижкой
    const names = Object.keys(GL).filter(k => me[k] != null).sort((a, b) => me[a] - me[b]);
    const pos = names.map(k => ({ k, lon: me[k], d: me[k] }));
    for (let it = 0; it < 60; it++) {
      let moved = false;
      for (let i = 0; i < pos.length; i++) {
        const a = pos[i], b = pos[(i + 1) % pos.length]; if (pos.length < 2) break;
        const gap = ((b.d - a.d) + 360) % 360;
        if (gap < 9 && !(i === pos.length - 1 && gap > 180)) { const push = (9 - gap) / 2; a.d -= push; b.d += push; moved = true; }
      }
      if (!moved) break;
    }
    for (const p of pos) {
      const [x1, y1] = pt(p.lon, 370), [x2, y2] = pt(p.lon, 360), [gx, gy] = pt(p.d, 330), [lx, ly] = pt(p.d, 296);
      P.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#8D93A5" stroke-width="2"/>`);
      P.push(`<text x="${f(gx)}" y="${f(gy)}" font-size="26" fill="#ECEEF4" text-anchor="middle" dominant-baseline="central">${GL[p.k]}︎</text>`);
      const retro = n.sp && n.sp[p.k] < 0 && !['Узел'].includes(p.k);
      P.push(`<text x="${f(lx)}" y="${f(ly)}" font-size="12" fill="#C3C8D6" text-anchor="middle" dominant-baseline="central">${Math.floor(p.lon % 30)}°${retro ? 'ʀ' : ''}</text>`);
    }
    // аспекты
    const AS = [[0, 8, '#3bb9d6'], [60, 5, '#2a9d4b'], [90, 6, '#d33'], [120, 7, '#2a9d4b'], [180, 8, '#d33']];
    const pl = ['Солнце', 'Луна', 'Меркурий', 'Венера', 'Марс', 'Юпитер', 'Сатурн', 'Уран', 'Нептун', 'Плутон'];
    for (let i = 0; i < pl.length; i++) for (let j = i + 1; j < pl.length; j++) {
      const d = Math.abs(sd(me[pl[i]], me[pl[j]]));
      for (const [ang, orb, col] of AS) {
        if (ang === 0) continue;
        if (Math.abs(d - ang) <= orb - (i > 6 && j > 6 ? 3 : 0)) { const [x1, y1] = pt(me[pl[i]], 190), [x2, y2] = pt(me[pl[j]], 190); P.push(`<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="${col}" stroke-width="1.2" opacity=".85"/>`); }
      }
    }
    P.push('</svg>');
    return P.join('');
  }
  return { svg, GL };
})();
if (typeof module !== 'undefined') module.exports = WHEEL;
