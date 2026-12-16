// Atria — матрица судьбы: расчёт точек и картинка SVG (тёмная тема).
var MATRIX = (function () {
  const red = n => { while (n > 22) n = String(n).split('').reduce((a, b) => a + +b, 0); return n; };
  const dsum = n => String(n).split('').reduce((a, b) => a + +b, 0);

  function calc(day, month, year) {
    const A = red(day), B = red(month), C = red(dsum(year)), D = red(A + B + C), E = red(A + B + C + D);
    const F = red(A + B), G = red(B + C), H = red(C + D), I = red(D + A);
    const inner = x => { const c = red(x + E); return [red(x + c), c]; }; // [ближе к краю, ближе к центру]
    const [A2, A1] = inner(A), [B2, B1] = inner(B), [C2, C1] = inner(C), [D2, D1] = inner(D);
    const [F2, F1] = inner(F), [G2, G1] = inner(G), [H2, H1] = inner(H), [I2, I1] = inner(I);
    const X = red(C1 + D1), MONEY = red(X + C1), LOVE = red(X + D1);
    const sky = red(B + D), earth = red(A + C), personal = red(sky + earth);
    const male = red(F + H), female = red(G + I), social = red(male + female), spirit = red(personal + social);
    // возрастная линия: 8 главных точек по 10 лет, между ними 7 промежуточных (шаг 1,25 года)
    const ring = [A, F, B, G, C, H, D, I];
    const ages = [];
    for (let k = 0; k < 8; k++) {
      const a = ring[k], b = ring[(k + 1) % 8];
      const m5 = red(a + b), m25 = red(a + m5), m75 = red(m5 + b), m125 = red(a + m25), m375 = red(m25 + m5), m625 = red(m5 + m75), m875 = red(m75 + b);
      const base = k * 10;
      ages.push([base, a], [base + 1.25, m125], [base + 2.5, m25], [base + 3.75, m375], [base + 5, m5], [base + 6.25, m625], [base + 7.5, m75], [base + 8.75, m875]);
    }
    return { A, B, C, D, E, F, G, H, I, A1, A2, B1, B2, C1, C2, D1, D2, F1, F2, G1, G2, H1, H2, I1, I2, X, MONEY, LOVE, sky, earth, personal, male, female, social, spirit, ages };
  }
  const personalYear = (m, y) => red(m.A + m.B + dsum(y));

  function svg(m) {
    const cx = 500, cy = 500, f = v => v.toFixed(1);
    const P = [];
    const C = { bg: '#0B0C12', line: '#2A2C3A', line2: '#4A4E63', mut: '#8D93A5', ink: '#ECEEF4', fill: '#1A1B25', A: '#8e3fa8', C: '#d9443a', E: '#C08A2E', money: '#f0a24a' };
    P.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" font-family="Onest, DejaVu Sans, sans-serif"><rect width="100%" height="100%" fill="${C.bg}"/>`);
    const R = 345, Rc = 244 * Math.SQRT2; // радиус главных точек и углов
    const oct = [];
    for (let k = 0; k < 8; k++) { const a = Math.PI - k * Math.PI / 4; oct.push([cx + 387 * Math.cos(a), cy - 387 * Math.sin(a)]); }
    // внешний восьмиугольник
    P.push(`<polygon points="${oct.map(p => f(p[0]) + ',' + f(p[1])).join(' ')}" fill="none" stroke="${C.line}" stroke-width="1.5"/>`);
    P.push(`<polygon points="155,500 500,155 845,500 500,845" fill="none" stroke="${C.line2}" stroke-width="2"/>`);
    P.push(`<polygon points="256,256 744,256 744,744 256,744" fill="none" stroke="${C.line2}" stroke-width="2"/>`);
    P.push(`<circle cx="500" cy="500" r="213.9" fill="none" stroke="${C.line}"/>`);
    P.push(`<line x1="845" y1="500" x2="155" y2="500" stroke="${C.line}"/><line x1="500" y1="155" x2="500" y2="845" stroke="${C.line}"/>`);
    P.push(`<line x1="348.7" y1="348.7" x2="651.3" y2="651.3" stroke="#4a5ab8" stroke-width="2"/><line x1="651.3" y1="348.7" x2="348.7" y2="651.3" stroke="#d24b3c" stroke-width="2"/>`);
    P.push(`<line x1="662.1" y1="500" x2="500" y2="662.1" stroke="${C.line}" stroke-dasharray="6 5"/>`);
    // возрастные точки на внешнем восьмиугольнике
    const lbl = a => { const n = Math.round(a * 100) / 100; if (Number.isInteger(n) && n % 10 === 5) return n + ' лет'; const lo = Math.floor(n); return lo + '–' + (lo + 1); };
    for (let k = 0; k < 8; k++) {
      const p0 = oct[k], p1 = oct[(k + 1) % 8];
      for (let j = 1; j <= 7; j++) {
        const t = j / 8, x = p0[0] + (p1[0] - p0[0]) * t, y = p0[1] + (p1[1] - p0[1]) * t;
        const [age, val] = m.ages[k * 8 + j];
        const dx = x - cx, dy = y - cy, L = Math.hypot(dx, dy), ox = dx / L, oy = dy / L;
        // нормаль к стороне для подписи
        const sx = p1[0] - p0[0], sy = p1[1] - p0[1], sl = Math.hypot(sx, sy); let nx = -sy / sl, ny = sx / sl; if (nx * ox + ny * oy < 0) { nx = -nx; ny = -ny; }
        P.push(`<circle cx="${f(x)}" cy="${f(y)}" r="3" fill="${C.mut}"/>`);
        P.push(`<text x="${f(x + nx * 20)}" y="${f(y + ny * 20)}" font-size="17" fill="${C.ink}" font-weight="600" text-anchor="middle" dominant-baseline="central">${val}</text>`);
        P.push(`<text x="${f(x - nx * 14)}" y="${f(y - ny * 14)}" font-size="10.5" fill="${C.mut}" text-anchor="middle" dominant-baseline="central">${lbl(age)}</text>`);
      }
    }
    const dot = (x, y, r, val, fill, stroke, fs, ink) => P.push(`<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/><text x="${f(x)}" y="${f(y)}" font-size="${fs}" text-anchor="middle" dominant-baseline="central" fill="${ink}" font-weight="600">${val}</text>`);
    const main = [[155, 500, m.A, C.A, '0 лет', 73, 500], [256, 256, m.F, null, '10 лет', 198.1, 198.1], [500, 155, m.B, C.A, '20 лет', 500, 73], [744, 256, m.G, null, '30 лет', 801.9, 198.1],
      [845, 500, m.C, C.C, '40 лет', 927, 500], [744, 744, m.H, null, '50 лет', 801.9, 801.9], [500, 845, m.D, C.C, '60 лет', 500, 927], [256, 744, m.I, null, '70 лет', 198.1, 801.9]];
    for (const [x, y, v, col, lab, lx, ly] of main) {
      if (col) dot(x, y, 40, v, col, col, 34, '#fff'); else dot(x, y, 34, v, C.fill, C.mut, 30, '#fff');
      P.push(`<text x="${lx}" y="${ly}" font-size="15" fill="${C.mut}" text-anchor="middle" dominant-baseline="central">${lab}</text>`);
    }
    const sm = (x, y, v, r, fs, col) => col ? dot(x, y, r, v, col, col, fs, '#fff') : dot(x, y, r, v, C.fill, C.mut, fs, C.ink);
    sm(224, 500, m.A2, 22, 20); sm(286.1, 500, m.A1, 20, 19);
    sm(500, 224, m.B2, 22, 20); sm(500, 286.1, m.B1, 20, 19);
    sm(776, 500, m.C2, 22, 20); sm(713.9, 500, m.C1, 20, 19, C.money);
    sm(500, 776, m.D2, 22, 20); sm(500, 713.9, m.D1, 20, 19, C.money);
    sm(348.7, 348.7, m.F1, 20, 19); sm(304.8, 304.8, m.F2, 20, 19);
    sm(651.3, 348.7, m.G1, 20, 19); sm(695.2, 304.8, m.G2, 20, 19);
    sm(651.3, 651.3, m.H1, 20, 19); sm(695.2, 695.2, m.H2, 20, 19);
    sm(348.7, 651.3, m.I1, 20, 19); sm(304.8, 695.2, m.I2, 20, 19);
    sm(581.1, 581.1, m.X, 20, 19); sm(621.6, 540.5, m.MONEY, 18, 17); sm(540.5, 621.6, m.LOVE, 18, 17);
    P.push(`<text x="651.6" y="522.5" font-size="26" fill="#3aa84a" font-weight="700">$</text><text x="504.5" y="629.6" font-size="24" fill="#d33">♥</text>`);
    dot(500, 500, 46, m.E, C.E, '#c9962e', 40, '#fff');
    P.push('</svg>');
    return P.join('');
  }
  return { red, dsum, calc, personalYear, svg };
})();
if (typeof module !== 'undefined') module.exports = MATRIX;
