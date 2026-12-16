// Atria — разборы: матрица, натальная карта, работа, партнёр, город и страна, атмакарака.
var TEXTS = (function () {
  function build(ctx) {
    const { AS, D, X, natal: n, mx, birth, G, name, cityLabel } = ctx;
    const me = n.me, H = n.hasHouses, sd = AS.sd;
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    const cap = s => s ? s[0].toUpperCase() + s.slice(1) : s;
    const sg = lon => Math.floor(AS.norm(lon) / 30);
    const SN = lon => D.SIGNS[sg(lon)], SI = lon => D.SIGN_IN[sg(lon)];
    const hs = lon => AS.houseOf(lon, n.cusps);
    const HM = h => G(X.HOUSES[h]);
    const ARC = k => X.ARC[k];
    const retro = p => n.sp[p] < 0 && !['Солнце', 'Луна', 'Узел'].includes(p);
    const card = (h4, where, body, list) => `<div class="pc"><h4>${h4}</h4>${where ? `<div class="where">В карте: ${where}</div>` : ''}${body ? `<p>${body}</p>` : ''}${list && list.length ? `<ul class="asp">${list.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}</div>`;
    const sec = (h3, inner) => `<section class="sec"><h3>${h3}</h3>${inner}</section>`;
    const short = (lst) => `<section class="sec"><h3>Коротко о главном</h3><ul>${lst.map(x => { const i = x.indexOf(': '); return i > 0 && i < 60 ? `<li><b>${x.slice(0, i)}:</b> ${x.slice(i + 2)}</li>` : `<li>${x}</li>`; }).join('')}</ul></section>`;
    const PL = ['Солнце', 'Луна', 'Меркурий', 'Венера', 'Марс', 'Юпитер', 'Сатурн', 'Уран', 'Нептун', 'Плутон'];
    const hPart = p => H ? `, ${hs(me[p])}-й дом (${HM(hs(me[p]))})` : '';
    const pSign = p => G(D.P_SIGN[p][sg(me[p])]);
    const pHouse = p => H ? G(D.P_HOUSE[p][hs(me[p]) - 1]) : '';
    const both = p => cap(pSign(p)) + '.' + (H ? ' ' + cap(pHouse(p)) + '.' : '');
    const bday = `${String(birth.d).padStart(2, '0')}.${String(birth.m).padStart(2, '0')}.${birth.y}`;
    const btime = birth.timeKnown === false ? 'время неизвестно' : `${String(birth.hh).padStart(2, '0')}:${String(birth.mi).padStart(2, '0')}`;

    // ---------- аспекты между планетами ----------
    const ASPS = [];
    for (let i = 0; i < PL.length; i++) for (let j = i + 1; j < PL.length; j++) {
      const a = PL[i], b = PL[j]; if (i >= 7 && j >= 7) continue;
      const d = Math.abs(sd(me[a], me[b]));
      for (const [ang, orb, kind] of [[0, 8, 'conj'], [60, 4, 'soft'], [90, 6, 'hard'], [120, 6, 'soft'], [180, 7, 'hard']]) {
        let o = orb; if (a === 'Луна' && !(birth.timeKnown !== false)) o -= 2; if (j >= 7) o -= 1.5;
        if (Math.abs(d - ang) > o) continue;
        const key = a + '|' + b, pair = D.ASP[key];
        let t;
        const malefic = ['Марс', 'Сатурн', 'Плутон'].includes(b) || ['Марс', 'Сатурн'].includes(a);
        const k2 = kind === 'conj' ? (malefic && b !== 'Юпитер' && a !== 'Венера' ? 'hard' : 'soft') : kind;
        if (pair) t = G(pair[k2 === 'soft' ? 0 : 1]);
        else t = k2 === 'soft' ? `${D.THEME[a]} и ${D.THEME[b]} помогают друг другу` : `${D.THEME[a]} и ${D.THEME[b]} спорят — напряжение, которое даёт рост`;
        ASPS.push({ a, b, ang, kind: k2, orb: Math.abs(d - ang), t });
      }
    }
    ASPS.sort((x, y) => x.orb - y.orb);
    const aspOf = p => ASPS.filter(x => x.a === p || x.b === p);
    const KN = { soft: 'поддерживают друг друга', hard: 'конфликтуют' };
    const KN2 = { 0: 'слиты вместе', 60: 'мягко поддерживают друг друга', 120: 'поддерживают друг друга', 90: 'конфликтуют', 180: 'тянут в разные стороны' };
    const aspList = p => aspOf(p).slice(0, 4).map(x => `с ${D.CASES[x.a === p ? x.b : x.a][3]} (${KN2[x.ang]}): ${x.t}`);

    // ---------- натальная карта ----------
    const natal = (() => {
      const out = [`<p class="note">Натальная карта: ${bday}, ${btime}${cityLabel ? ', ' + esc(cityLabel) : ''}.${H ? ' Дома по Плацидусу.' : ' Время рождения неизвестно, поэтому дома, Асцендент и MC не считаются — описание только по знакам.'} В каждой карточке сначала — что стоит в карте, потом — что это значит.</p>`];
      const top = [];
      if (H) top.push(`Как тебя видят: ${G(D.ASC_LOOK[sg(me['Асц'])])}.`);
      top.push(`Источник сил: ${pSign('Солнце')}.`);
      top.push(`Что нужно для спокойствия: ${pSign('Луна')}.`);
      if (ASPS[0]) top.push(`Самая сильная связь — ${ASPS[0].a} и ${ASPS[0].b}: ${ASPS[0].t}.`);
      let focus = null;
      if (H) { const cnt = {}; PL.forEach(p => { const h = hs(me[p]); (cnt[h] = cnt[h] || []).push(p); }); const best = Object.entries(cnt).sort((a, b) => b[1].length - a[1].length)[0]; if (best[1].length >= 2) { focus = best; top.push(`Где сосредоточена жизнь: ${best[0]}-й дом — ${HM(best[0])} (${best[1].join(', ')}).`); } }
      out.push(short(top));
      let s1 = '';
      if (H) { const r = D.RULER[sg(me['Асц'])]; s1 += card('Асцендент — как тебя видят', `Асцендент ${SI(me['Асц'])}; его хозяин ${r} ${SI(me[r])} в ${hs(me[r])}-м доме`, `${cap(G(D.ASC_LOOK[sg(me['Асц'])]))}. Главная энергия уходит в сферу «${HM(hs(me[r]))}».`); }
      s1 += card('Солнце — ты и твои силы', `Солнце ${SI(me['Солнце'])}${hPart('Солнце')}`, both('Солнце'), aspList('Солнце'));
      s1 += card('Луна — чувства и что нужно для спокойствия', `Луна ${SI(me['Луна'])}${hPart('Луна')}${birth.timeKnown === false ? ' (без времени рождения Луна может стоять в соседнем знаке)' : ''}`, both('Луна'), aspList('Луна'));
      out.push(sec('1. Личность', s1));
      out.push(sec('2. Мышление и общение', card('Меркурий — как думаешь и говоришь', `Меркурий ${SI(me['Меркурий'])}${hPart('Меркурий')}${retro('Меркурий') ? ', идёт назад' : ''}`, both('Меркурий'), aspList('Меркурий'))));
      out.push(sec('3. Любовь, вкус, деньги', card('Венера — как любишь и что ценишь', `Венера ${SI(me['Венера'])}${hPart('Венера')}${retro('Венера') ? ', идёт назад' : ''}`, both('Венера'), aspList('Венера'))));
      out.push(sec('4. Энергия и действие', card('Марс — как действуешь и добиваешься', `Марс ${SI(me['Марс'])}${hPart('Марс')}${retro('Марс') ? ', идёт назад' : ''}`, both('Марс'), aspList('Марс'))));
      out.push(sec('5. Удача и уроки', card('Юпитер — где удача', `Юпитер ${SI(me['Юпитер'])}${hPart('Юпитер')}${retro('Юпитер') ? ', идёт назад' : ''}`, both('Юпитер'), aspList('Юпитер')) + card('Сатурн — где уроки и опора', `Сатурн ${SI(me['Сатурн'])}${hPart('Сатурн')}${retro('Сатурн') ? ', идёт назад' : ''}`, both('Сатурн'), aspList('Сатурн'))));
      const gen = p => card(`${p} — ${{ 'Уран': 'где свобода и резкие перемены', 'Нептун': 'где вдохновение и туман', 'Плутон': 'где кризисы и сила' }[p]}`, `${p} ${SI(me[p])}${hPart(p)}${retro(p) ? ', идёт назад' : ''}`, H ? cap(pHouse(p)) + '. Знак у этой планеты один на целое поколение, лично тебя описывает дом.' : `Знак у этой планеты один на целое поколение; лично тебя описал бы дом, а для него нужно время рождения.`, aspList(p));
      out.push(sec('6. Глубинные перемены', gen('Уран') + gen('Нептун') + gen('Плутон')));
      out.push(sec('7. Уязвимое место', card('Хирон — уязвимое место', `Хирон ${SI(me['Хирон'])}${H ? `, ${hs(me['Хирон'])}-й дом` : ''}`, H ? cap(G(D.P_HOUSE['Хирон'][hs(me['Хирон']) - 1])) + '. Через эту тему ты лучше всего понимаешь и умеешь поддержать других.' : `Тема знака: ${D.STYLE[sg(me['Хирон'])]}. Через эту тему ты лучше всего понимаешь и умеешь поддержать других.`)));
      if (H) {
        const cnt = {}; PL.forEach(p => { const h = hs(me[p]); (cnt[h] = cnt[h] || []).push(p); });
        const tops = Object.entries(cnt).filter(([h, l]) => l.length >= 2).sort((a, b) => b[1].length - a[1].length).slice(0, 3);
        const el = [0, 0, 0, 0]; ['Солнце', 'Луна', 'Меркурий', 'Венера', 'Марс', 'Асц', 'MC', 'Юпитер'].forEach(p => el[sg(me[p]) % 4]++);
        const elS = el.map((v, i) => [D.ELEM[i], v]).sort((a, b) => b[1] - a[1]).map(([e, v]) => `${e} — ${v}`).join(', ');
        out.push(sec('8. Где сосредоточена жизнь', `<div class="pc"><ul class="asp">${tops.map(([h, l]) => `<li>${h}-й дом — ${HM(h)}: ${l.join(', ')}. Эта сфера — одна из главных в жизни.</li>`).join('') || '<li>Планеты распределены ровно, без явного перекоса.</li>'}</ul><p>Стихии: ${elS}.</p></div>`));
      }
      const softs = ASPS.filter(x => x.kind === 'soft').slice(0, 4), hards = ASPS.filter(x => x.kind === 'hard').slice(0, 4);
      out.push(sec(`${H ? 9 : 8}. Сильные стороны и уязвимости`, card('Сильные стороны', 'мягкие связи между планетами и знаки главных точек', '', softs.map(x => `${x.a} и ${x.b}: ${x.t}`).concat([`Солнце ${SI(me['Солнце'])}: ${pSign('Солнце')}`])) + card('Уязвимости', 'напряжённые связи между планетами', '', hards.map(x => `${x.a} и ${x.b}: ${x.t}`))));
      const nodeS = sg(me['Узел']), south = AS.norm(me['Узел'] + 180);
      let nd = card('Северный узел — куда расти', `Северный узел ${SI(me['Узел'])}${H ? `, ${hs(me['Узел'])}-й дом` : ''}`, `${H ? 'Задача — ' + G(D.NODE_HOUSE[hs(me['Узел']) - 1]) + '; ' : 'Задача — развивать качества знака: '}${H ? 'в стиле знака: ' : ''}${D.STYLE[nodeS]}.`);
      nd += card(G('Южный узел — с чем {пришла|пришёл}'), `Южный узел ${SI(south)}${H ? `, ${hs(south)}-й дом` : ''}`, G(`С чем {пришла|пришёл}: это получается легко и привычно, но если застрять тут, жизнь буксует. Привычное: ${D.STYLE[sg(south)]}${H ? ', сфера «' + HM(hs(south)) + '»' : ''}.`));
      nd += card('Сатурн — главный урок', `Сатурн ${SI(me['Сатурн'])}${H ? `, ${hs(me['Сатурн'])}-й дом` : ''}`, both('Сатурн'));
      out.push(sec(`${H ? 10 : 9}. Задача жизни`, nd));
      if (H) {
        const hcard = (h, ttl) => { const c = n.cusps[h - 1], r = D.RULER[sg(c)], inH = PL.filter(p => hs(me[p]) === h); return card(ttl, `${h}-й дом ${SI(c)}; хозяин ${r} в ${hs(me[r])}-м доме${inH.length ? '; в доме: ' + inH.join(', ') : ''}`, `Стиль этой сферы: ${D.STYLE[sg(c)]}. Связана со сферой «${HM(hs(me[r]))}».`, inH.map(p => `${p}: ${G(D.P_HOUSE[p][h - 1])}`)); };
        out.push(sec('11. Семья и детство', hcard(4, '4-й дом — дом детства и корни') + card('Луна — мама и эмоциональная атмосфера', `Луна ${SI(me['Луна'])}, ${hs(me['Луна'])}-й дом`, G(`Атмосфера, в которой ты {училась|учился} чувствовать: ${D.STYLE[sg(me['Луна'])]}.`), aspOf('Луна').slice(0, 3).map(x => `${x.a} и ${x.b}: ${x.t}`)) + hcard(10, '10-й дом — второй родитель и требования к тебе')));
        out.push(sec('12. Окружение', hcard(11, '11-й дом — друзья и сообщества') + hcard(3, '3-й дом — общение, братья и сёстры, соседи')));
        const a = sg(me['Асц']), v = sg(me['Венера']), l = sg(me['Луна']);
        out.push(sec('13. Внешность и стиль', card('Образ', `Асцендент ${SI(me['Асц'])}, Венера ${SI(me['Венера'])}, Луна ${SI(me['Луна'])}`, `Как выглядишь: ${G(D.ASC_LOOK[a])}. Стиль по Асценденту: ${D.ASC_STYLE[a]}.`, [`Цвета по Асценденту: ${D.COLORS[a]}`, `Цвета по Венере: ${D.COLORS[v]}`, `Что приятно телу (Луна): ${D.COMFORT[l]}`])));
      }
      const rows = (H ? [['Асцендент', me['Асц'], null], ['MC (вершина карьеры)', me['MC'], null]] : []).concat(PL.map(p => [p + (retro(p) ? ' (идёт назад)' : ''), me[p], p]), [['Хирон', me['Хирон'], 'Хирон'], ['Северный узел', me['Узел'], 'Узел']]);
      out.push(`<section class="sec"><h3>Таблица положений</h3><div class="pc"><div class="tw"><table><thead><tr><th>Планета или точка</th><th>Знак</th><th>Градус</th>${H ? '<th>Дом — сфера жизни</th>' : ''}</tr></thead><tbody>${rows.map(([nm, lon, p]) => `<tr><td>${nm}</td><td>${SN(lon)}</td><td>${Math.floor(lon % 30)}°${String(Math.floor((lon % 1) * 60)).padStart(2, '0')}′</td>${H ? `<td>${p ? hs(lon) + '-й — ' + HM(hs(lon)).split(',')[0] : '—'}</td>` : ''}</tr>`).join('')}</tbody></table></div></div></section>`);
      return out.join('');
    })();

    // ---------- матрица ----------
    const A = k => ARC(k);
    const acard = (n2, role, ext) => `<div class="arc"><div class="num">${n2}</div><div><b>${A(n2)[0]}</b> · <span class="role">${role}</span><p><span class="plus">плюс:</span> ${A(n2)[1]}</p><p><span class="minus">минус:</span> ${G(A(n2)[2])}</p>${ext ? `<p>${ext}</p>` : ''}</div></div>`;
    const m = mx;
    const matrix = (() => {
      const o = [`<p class="note">Матрица судьбы считается только по дате рождения. Это нумерология; описание по правилам системы.</p>`];
      o.push(sec('Центр — зона комфорта', acard(m.E, 'центр') + `<p>На этом держится личность: ${A(m.E)[1]}. Когда жизнь идёт против этого, выбивает сильнее всего.</p>`));
      o.push(sec('Личность — как тебя видят', acard(m.A, 'день рождения') + `<p>Первое впечатление и характер: ${A(m.A)[1]}.</p>`));
      o.push(sec('Таланты', `<p>Верхняя линия: ${m.B}, ${m.B2}, ${m.B1}.</p>` + acard(m.B, 'главный талант') + acard(m.B2, 'талант') + acard(m.B1, 'талант')));
      o.push(sec('Деньги', `<p>Правая точка — ${m.C}: материальная сторона жизни и проявление в обществе.</p>` + acard(m.C, 'материальная точка') + `<p>Канал денег: ${m.C1} → ${m.MONEY} → ${m.X}.</p>` + acard(m.C1, 'вход денег') + acard(m.MONEY, 'канал денег') + acard(m.X, 'центр каналов денег и отношений') + `<p>По матрице деньги приходят через: ${[m.C1, m.MONEY, m.X].map(k => X.ARCMONEY[k]).join('; ')}.</p>`));
      o.push(sec('Отношения', `<p>Канал отношений: ${m.D1} → ${m.LOVE} → ${m.X}.</p>` + acard(m.D1, 'вход в отношения') + acard(m.LOVE, 'канал отношений') + `<p>В отношениях по матрице: ${[m.D1, m.LOVE, m.X].map(k => X.ARCLOVE[k]).join('; ')}.</p>`));
      o.push(sec(`Нижняя точка и кармический хвост — ${m.D}, ${m.D2}, ${m.D1}`, acard(m.D, 'нижняя точка') + `<p>Урок, который повторяется, пока его не пройти. Минус, с которым нужно справиться: ${G(A(m.D)[2])}.</p>`));
      o.push(sec('Предназначения', `<div class="pc"><div class="tw"><table><thead><tr><th>Предназначение</th><th>Расчёт</th><th>Аркан</th></tr></thead><tbody><tr><td>Личное (примерно 20–40 лет)</td><td>небо ${m.B}+${m.D} → ${m.sky}, земля ${m.A}+${m.C} → ${m.earth}</td><td>${m.personal} · ${A(m.personal)[0]}</td></tr><tr><td>Социальное (40–60 лет)</td><td>мужское ${m.F}+${m.H} → ${m.male}, женское ${m.G}+${m.I} → ${m.female}</td><td>${m.social} · ${A(m.social)[0]}</td></tr><tr><td>Духовное (после 60)</td><td>${m.personal}+${m.social}</td><td>${m.spirit} · ${A(m.spirit)[0]}</td></tr></tbody></table></div><p>Личное: ${A(m.personal)[1]}. Социальное: ${A(m.social)[1]}.</p></div>`));
      const line = (ttl, where, ks) => card(ttl, where, '', ks.map(k => `${k} · ${A(k)[0]}: ${A(k)[1]}; минус: ${G(A(k)[2])}`));
      o.push(sec('Род', line('Мужская линия — род отца', `углы ${m.F} и ${m.H}, внутри ${m.F2}–${m.F1} и ${m.H1}–${m.H2}`, [...new Set([m.F, m.H, m.F1, m.H1])]) + line('Женская линия — род матери', `углы ${m.G} и ${m.I}, внутри ${m.G1}–${m.G2} и ${m.I2}–${m.I1}`, [...new Set([m.G, m.I, m.G1, m.I1])])));
      const pts = [[m.E, 'центр'], [m.A, 'личность'], [m.B, 'таланты'], [m.C, 'материальная точка'], [m.personal, 'личное предназначение']];
      o.push(sec('Сильные стороны и уязвимости по матрице', card('Сильные стороны', 'плюсы главных точек', '', pts.map(([k, r]) => `${k} · ${A(k)[0]} (${r}): ${A(k)[1]}`)) + card('Уязвимости', 'минусы главных точек и кармический хвост', '', pts.concat([[m.D, 'кармический хвост']]).map(([k, r]) => `${k} · ${A(k)[0]} (${r}): ${G(A(k)[2])}`))));
      const now = new Date(), age = (now - Date.UTC(birth.y, birth.m - 1, birth.d)) / (365.2425 * 864e5);
      const ag = m.ages.concat(m.ages.map(([a, v]) => [a + 80, v])).filter(([a]) => a >= age - 1.25 && a <= age + 6).slice(0, 6);
      const fd = a => { const t = new Date(Date.UTC(birth.y, birth.m - 1, birth.d) + a * 365.2425 * 864e5); return `${String(t.getUTCDate()).padStart(2, '0')}.${String(t.getUTCMonth() + 1).padStart(2, '0')}.${t.getUTCFullYear()}`; };
      const yrs = []; for (let y = now.getFullYear(); y < now.getFullYear() + 8; y++) { const k = ctx.M.personalYear(m, y); yrs.push(`${y} — ${k} · ${A(k)[0]}`); }
      o.push(sec('Возрастная линия — ближайшие годы', `<div class="pc"><div class="tw"><table><thead><tr><th>Возраст</th><th>С какой даты</th><th>Аркан</th></tr></thead><tbody>${ag.map(([a, v]) => `<tr><td>${String(a).replace('.', ',')}</td><td>${fd(a)}</td><td>${v} · ${A(v)[0]}</td></tr>`).join('')}</tbody></table></div><p>Личные годы (от дня рождения): ${yrs.join(', ')}.</p></div>`));
      return o.join('');
    })();

    // ---------- работа ----------
    const work = (() => {
      const o = [`<p class="note">Работа по натальной карте и по матрице. В каждой карточке сначала — что стоит в карте, потом — что это значит.</p>`];
      const top = [], fit = [];
      if (H) {
        const mcS = sg(me['MC']), r = D.RULER[mcS], rS = sg(me[r]), rH = hs(me[r]);
        top.push(`Что за работа: ${D.MC_SIGN[mcS][0]}.`);
        top.push(`Где и как: через сферу «${HM(rH)}»; ${G(D.P_HOUSE[r][rH - 1])}.`);
        top.push(`Сферы: ${D.MC_SIGN[mcS][1].split(', ').slice(0, 3).join(', ')}, ${D.MC_SIGN[rS][1].split(', ').slice(0, 2).join(', ')}.`);
        top.push(`Деньги по матрице: ${X.ARCMONEY[m.C1]}; ${X.ARCMONEY[m.MONEY]}.`);
        o.push(short(top));
        o.push(sec('1. Призвание', card('Вершина карьеры — какая работа твоя', `MC ${SI(me['MC'])}`, cap(D.MC_SIGN[mcS][0]) + '.', [`Профессии: ${D.MC_SIGN[mcS][1]}`])));
        const in10 = PL.filter(p => hs(me[p]) === 10);
        let c2 = card(`${r} — хозяин вершины карьеры`, `${r} ${SI(me[r])}, ${rH}-й дом`, `Карьера складывается через сферу «${HM(rH)}»: ${G(D.P_HOUSE[r][rH - 1])}. ${cap(G(D.P_SIGN[r] ? D.P_SIGN[r][rS] : D.STYLE[rS]))}.`, [`Профессии по этому знаку: ${D.MC_SIGN[rS][1]}`]);
        c2 += in10.length ? card('Планеты в 10-м доме', `в 10-м доме: ${in10.join(', ')}`, '', in10.map(p => `${p}: ${G(D.P_HOUSE[p][9])}`)) : card('10-й дом пустой', 'в 10-м доме нет планет', 'Карьера идёт через качество работы и хозяина вершины карьеры, а не через публичность и продвижение себя.');
        o.push(sec('2. Как идёт карьера', c2));
        const c6 = n.cusps[5], in6 = PL.filter(p => hs(me[p]) === 6);
        o.push(sec('3. Повседневная работа', card('6-й дом — как ты работаешь каждый день', `6-й дом ${SI(c6)}${in6.length ? '; там ' + in6.join(', ') : ''}`, `Рабочий стиль: ${D.STYLE[sg(c6)]}.`, in6.map(p => `${p}: ${G(D.P_HOUSE[p][5])}`))));
        const c2h = n.cusps[1], r2 = D.RULER[sg(c2h)], in2 = PL.filter(p => hs(me[p]) === 2);
        o.push(sec('4. Деньги', card('2-й дом — как приходят деньги', `2-й дом ${SI(c2h)}; хозяин ${r2} в ${hs(me[r2])}-м доме${in2.length ? '; там ' + in2.join(', ') : ''}`, `Доход приходит через сферу «${HM(hs(me[r2]))}»; стиль — ${D.STYLE[sg(c2h)]}.`, in2.map(p => `${p}: ${G(D.P_HOUSE[p][1])}`))
          + card('Парс Фортуны — точка удачи', `Парс Фортуны ${SI(me['Фортуна'])}, ${hs(me['Фортуна'])}-й дом`, `Удача и лёгкие деньги приходят через сферу «${HM(hs(me['Фортуна']))}», в стиле: ${D.STYLE[sg(me['Фортуна'])]}.`)
          + card('Венера и Юпитер — где деньги идут легче', `Венера в ${hs(me['Венера'])}-м доме, Юпитер в ${hs(me['Юпитер'])}-м доме`, '', [`Венера: ${pHouse('Венера')}`, `Юпитер: ${pHouse('Юпитер')}`])));
        fit.push(...D.MC_SIGN[mcS][1].split(', ').slice(0, 3).map(x => [cap(x), `вершина карьеры ${SI(me['MC'])}`]), ...D.MC_SIGN[rS][1].split(', ').slice(0, 2).map(x => [cap(x), `хозяин карьеры ${r} ${SI(me[r])}`]));
      } else {
        const sS = sg(me['Солнце']);
        top.push(`Сильные стороны в работе: ${D.STYLE[sS]}.`, `Деньги по матрице: ${X.ARCMONEY[m.C1]}; ${X.ARCMONEY[m.MONEY]}.`);
        o.push(short(top));
        o.push(`<p class="note">Без времени рождения нет вершины карьеры и домов, поэтому работа описана по знакам планет и по матрице.</p>`);
        o.push(sec('1. Склонности по Солнцу', card('Солнце — что заряжает', `Солнце ${SI(me['Солнце'])}`, cap(pSign('Солнце')) + '.', [`Профессии по знаку: ${D.MC_SIGN[sS][1]}`])));
        fit.push(...D.MC_SIGN[sS][1].split(', ').slice(0, 4).map(x => [cap(x), `Солнце ${SI(me['Солнце'])}`]));
      }
      o.push(sec('5. Рабочие качества', card('Меркурий — как думаешь в работе', `Меркурий ${SI(me['Меркурий'])}${hPart('Меркурий')}`, both('Меркурий')) + card('Сатурн — где дисциплина', `Сатурн ${SI(me['Сатурн'])}${hPart('Сатурн')}`, both('Сатурн'))));
      o.push(sec('6. По матрице', card(`Материальная точка — ${m.C} · ${A(m.C)[0]}`, 'правая точка матрицы', cap(X.ARCMONEY[m.C]) + '.') + card(`Канал денег — ${m.C1} → ${m.MONEY} → ${m.X}`, 'линия от правой точки к центру', '', [`${m.C1} · ${A(m.C1)[0]} (вход денег): ${X.ARCMONEY[m.C1]}`, `${m.MONEY} · ${A(m.MONEY)[0]}: ${X.ARCMONEY[m.MONEY]}`, `${m.X} · ${A(m.X)[0]}: ${X.ARCMONEY[m.X]}`]) + card(`Таланты — ${m.B} · ${A(m.B)[0]}`, 'верхняя точка', cap(A(m.B)[1]) + '.') + card('Предназначения', `личное ${m.personal} · ${A(m.personal)[0]}, социальное ${m.social} · ${A(m.social)[0]}`, `До 40 лет: ${A(m.personal)[1]}. После 40: ${A(m.social)[1]}.`)));
      o.push(sec('Итог — что подходит', `<div class="pc"><div class="tw"><table><tbody>${fit.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table></div><p>По матрице деньги — через ${X.ARCMONEY[m.C1]}.</p></div>`));
      return o.join('');
    })();

    // ---------- партнёр ----------
    const partner = (() => {
      const o = [`<p class="note">Партнёр по натальной карте и по матрице. Точную совместимость считают по полной дате, времени и месту рождения обоих; ниже — то, что видно заранее.</p>`];
      const L = [];
      if (H) {
        const ds = sg(me['Дсц']), r7 = D.RULER[ds], in7 = PL.filter(p => hs(me[p]) === 7);
        L.push(`Точка партнёра (Десцендент) ${SI(me['Дсц'])}: ${D.DSC_SIGN[ds]}.`);
        L.push(`Хозяин 7-го дома — ${r7}, стоит ${SI(me[r7])} в ${hs(me[r7])}-м доме: партнёр связан со сферой «${HM(hs(me[r7]))}» — там вы встречаетесь или это главное в вашем союзе.`);
        L.push(in7.length ? `В 7-м доме: ${in7.join(', ')} — ${in7.map(p => G(D.P_HOUSE[p][6])).join('; ')}.` : '7-й дом пустой: отношения строятся не сразу и зависят от хозяина дома.');
      }
      L.push(`Венера ${SI(me['Венера'])}: ${pSign('Венера')}.`);
      L.push(`Марс ${SI(me['Марс'])}: притягивают люди, в которых есть ${D.STYLE[sg(me['Марс'])]}.`);
      o.push(sec('По натальной карте', `<div class="pc"><ul class="asp">${L.map(x => `<li>${x}</li>`).join('')}</ul></div>`));
      // даты рождения партнёра — когда Солнце стоит на твоих точках
      const keys = (H ? [['Дсц', 'на твоей точке партнёра']] : []).concat([['Венера', 'на твоей Венере'], ['Луна', 'на твоей Луне']]);
      const MONG = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
      const ranges = keys.map(([k, why]) => {
        const days = []; const y = 2001;
        for (let d = 0; d < 365; d++) { const t = new Date(Date.UTC(y, 0, 1 + d, 12)); if (Math.abs(sd(AS.lonOf('Солнце', t), me[k])) <= 2) days.push(t); }
        if (!days.length) return null; const a = days[0], b = days[days.length - 1];
        const fmt = (x, full) => full ? `${x.getUTCDate()} ${MONG[x.getUTCMonth()]}` : `${x.getUTCDate()}`;
        return [a.getUTCMonth() === b.getUTCMonth() ? `${a.getUTCDate()}–${b.getUTCDate()} ${MONG[a.getUTCMonth()]}` : `${fmt(a, 1)} – ${fmt(b, 1)}`, why];
      }).filter(Boolean);
      o.push(sec('Даты рождения партнёра', `<div class="pc"><p>Солнце ${G('{партнёра|партнёрши}')} каждый год стоит в одном месте в зависимости от даты рождения, поэтому по дате видно, на какую точку твоей карты оно попадает.</p><ul class="asp">${ranges.map(([r, w]) => `<li>${G('{Рождённый|Рождённая}')} ${r} — ${G('{его|её}')} Солнце ${w}</li>`).join('')}</ul>${H ? `<p>Хорошо, если у ${G('{партнёра|партнёрши}')} Луна или Асцендент в стихии твоего Десцендента (${D.ELEM[sg(me['Дсц']) % 4]}) — это видно только по ${G('{его|её}')} времени рождения.</p>` : ''}</div>`));
      const nums = [...new Set([m.D1, m.LOVE, m.X, m.E])];
      const dates = []; for (let d = 1; d <= 31; d++) if (nums.includes(ctx.M.red(d))) dates.push(d);
      o.push(sec('По матрице — число рождения партнёра', `<div class="pc"><p>Одна из распространённых проверок в матрице: совпадает ли аркан дня партнёра (число рождения; больше 22 — сумма цифр) с твоими точками любви, центром каналов и центром матрицы: ${nums.map(k => `${k} · ${A(k)[0]}`).join(', ')}.</p><p>Подходящие числа рождения: ${dates.join(', ')}.</p></div>`));
      o.push(sec('Итог', `<div class="pc"><p>По карте сильнее всего — ${G('{партнёр, рождённый|партнёрша, рождённая}')} ${ranges.map(r => r[0]).join(', ') || '—'}. По матрице — ${G('{рождённый|рождённая}')} ${dates.join(', ')} числа.</p></div>`));
      return o.join('');
    })();

    // ---------- город и страна ----------
    let placeTop = [];
    const place = (() => {
      const o = [`<p class="note">Город и страна по астрокартографии: где в момент рождения планеты стояли на углах неба. Одна минута времени рождения сдвигает линии примерно на 20–25 км. На странице «Глобус» линии видно на карте мира.</p>`];
      if (birth.timeKnown === false) { o.push('<p>Для астрокартографии нужно точное время рождения — без него линии не считаются.</p>'); return o.join(''); }
      const lines = ctx.acg; const KM = 111.2;
      const ANG = { MC: 'в карьере и репутации', ASC: 'в том, какой ты становишься там {сама|сам}', DSC: 'в отношениях и партнёрстве', IC: 'в доме и чувстве корней' };
      const GOOD = { 'Венера': 'любовь', 'Юпитер': 'удача и рост', 'Солнце': 'заметность и силы', 'Меркурий': 'общение', 'Луна': 'чувство дома' };
      const BAD = { 'Марс': 'энергия и напор, но и конфликты', 'Сатурн': 'тяжесть и ответственность', 'Плутон': 'кризисы и перестройка', 'Нептун': 'туман и иллюзии', 'Уран': 'нестабильность и резкие перемены' };
      const dist = (c, pts) => { let best = 1e9; for (let i = 1; i < pts.length; i++) { const [x1, y1] = pts[i - 1], [x2, y2] = pts[i]; if (Math.abs(y1 - c[1]) > 3 && Math.abs(y2 - c[1]) > 3) continue; let dx = x2 - x1; if (dx > 180 || dx < -180) continue; const k = Math.cos(c[1] * Math.PI / 180); const ax = (c[0] - x1) * k, ay = c[1] - y1, bx = dx * k, by = y2 - y1; const l = bx * bx + by * by; const t = l ? Math.max(0, Math.min(1, (ax * bx + ay * by) / l)) : 0; const ex = ax - t * bx, ey = ay - t * by; best = Math.min(best, Math.hypot(ex, ey) * KM); } return best; };
      const good = [], bad = [];
      for (const [cn, la, lo, country] of X.CITIES) {
        const hitsG = [], hitsB = [];
        for (const p of Object.keys(lines)) for (const a of ['MC', 'ASC', 'DSC', 'IC']) {
          const d = dist([lo, la], lines[p][a]); if (d > 160) continue;
          if (GOOD[p] && (a !== 'IC' || ['Луна', 'Венера', 'Юпитер'].includes(p))) hitsG.push([p, a, d]);
          if (BAD[p] && (a === 'MC' || a === 'ASC') && d < 100) hitsB.push([p, a, d]);
        }
        if (hitsG.length && !hitsB.some(h => h[2] < 60)) good.push({ cn, country, hits: hitsG.sort((a, b) => a[2] - b[2]), sc: hitsG.reduce((s, h) => s + (1 - h[2] / 170) * (h[0] === 'Юпитер' || h[0] === 'Венера' ? 1.3 : 1), 0) });
        if (hitsB.length) bad.push({ cn, country, h: hitsB.sort((a, b) => a[2] - b[2])[0] });
      }
      good.sort((a, b) => b.sc - a.sc); bad.sort((a, b) => a.h[2] - b.h[2]);
      const AN = { MC: 'MC', ASC: 'Асц', DSC: 'Дсц', IC: 'IC' };
      const top = good.slice(0, 14); placeTop = top.map(g => g.cn);
      o.push(sec('Лучшие места', top.length ? `<div class="pc"><div class="tw"><table><thead><tr><th>Город</th><th>Страна</th><th>Линии рядом</th><th>Что значит</th></tr></thead><tbody>${top.map(g => `<tr><td>${g.cn}</td><td>${g.country}</td><td>${g.hits.slice(0, 2).map(h => `${h[0]}-${AN[h[1]]} (${Math.round(h[2])} км)`).join('; ')}</td><td>${g.hits.slice(0, 2).map(h => `${GOOD[h[0]]} ${G(ANG[h[1]])}`).join('; ')}</td></tr>`).join('')}</tbody></table></div></div>` : '<p>Рядом с крупными городами из списка удачных линий нет — посмотри линии на «Глобусе».</p>'));
      const byC = {}; for (const g of good.slice(0, 30)) (byC[g.country] = byC[g.country] || []).push(g.cn);
      o.push(sec('Страны', `<div class="pc"><ul class="asp">${Object.entries(byC).slice(0, 10).map(([c, l]) => `<li>${c} — ${l.slice(0, 5).join(', ')}</li>`).join('')}</ul></div>`));
      o.push(sec('Где тяжелее', `<div class="pc"><ul class="asp">${bad.slice(0, 8).map(b => `<li>${b.cn} (${b.country}) — ${b.h[0]}-${AN[b.h[1]]}, ${Math.round(b.h[2])} км: ${BAD[b.h[0]]} ${G(ANG[b.h[1]])}</li>`).join('') || '<li>Тяжёлых линий рядом с крупными городами нет.</li>'}</ul></div>`));
      const main = [m.A, m.B, m.C, m.E, m.personal, m.social];
      o.push(sec('По матрице', `<div class="pc"><p>${main.includes(21) ? 'В твоих главных точках или предназначениях есть 21 Мир — по матрице это тяга к загранице и жизни в другой стране.' : main.includes(22) ? 'В главных точках есть 22 Шут — по матрице это свобода и лёгкость на подъём: переезды даются легче, чем многим.' : main.includes(7) ? 'В главных точках есть 7 Колесница — по матрице это движение и переезды ради цели.' : 'В главных точках матрицы нет явной тяги к загранице — место жизни лучше выбирать по линиям карты и по ощущениям.'}</p></div>`));
      return o.join('');
    })();

    // ---------- атмакарака ----------
    const vedic = (() => {
      const ay = AS.lahiri(n.date), seven = ['Солнце', 'Луна', 'Марс', 'Меркурий', 'Юпитер', 'Венера', 'Сатурн'];
      const sid = p => AS.norm(me[p] - ay), deg = p => sid(p) % 30;
      const ord = seven.slice().sort((a, b) => deg(b) - deg(a));
      const o = [`<p class="note">Ведическая астрология (джйотиш) — отдельная система: зодиак сдвинут примерно на 24° назад, поэтому знаки планет здесь другие, чем в западной карте. Расчёт по Лахири.</p>`];
      const gap = deg(ord[0]) - deg(ord[1]);
      o.push(sec('Атмакарака — планета души', card(ord[0], `${ord[0]} ${D.SIGN_IN[Math.floor(sid(ord[0]) / 30)]} (по ведическому зодиаку) — самый большой градус в знаке среди семи планет`, D.AK[ord[0]], gap < 1 ? [`Отрыв от второй планеты (${ord[1]}) маленький — меньше градуса, поэтому при небольшой ошибке во времени рождения результат стоит перепроверить.`] : [])));
      o.push(sec('Карьера и партнёр по джйотишу', card(`Аматьякарака — ${ord[1]}`, 'вторая по градусу планета — советник души, карьера', D.AMK[ord[1]]) + card(`Даракарака — ${ord[6]}`, 'планета с самым маленьким градусом — партнёр', D.DK[ord[6]])));
      o.push(`<section class="sec"><h3>Все караки</h3><div class="pc"><div class="tw"><table><thead><tr><th>Карака</th><th>Планета</th><th>Знак (ведический)</th></tr></thead><tbody>${ord.map((p, i) => `<tr><td>${D.KARAKA[i][0]} — ${D.KARAKA[i][1]}</td><td>${p}</td><td>${D.SIGNS[Math.floor(sid(p) / 30)]}</td></tr>`).join('')}</tbody></table></div>${H ? `<p>Ведический Асцендент: ${D.SIGNS[Math.floor(AS.norm(me['Асц'] - ay) / 30)]}.</p>` : ''}${birth.timeKnown === false ? '<p>Без времени рождения Луна может стоять в другом градусе — результат приблизительный.</p>' : ''}</div></section>`);
      return o.join('');
    })();

    const heads = h => { const t = h.match(/<h3>(.*?)<\/h3>/g) || []; return t.map(x => x.replace(/<\/?h3>/g, '').replace(/^\d+\.\s*/, '')).slice(0, 5).join(' · '); };
    const TABS = [['matrix', 'Матрица судьбы', matrix], ['natal', 'Натальная карта', natal], ['work', 'Работа', work], ['partner', 'Партнёр', partner], ['place', 'Город и страна', place], ['vedic', 'Атмакарака', vedic]];
    return { TABS: TABS.map(([k, nm, h]) => [k, nm, h, heads(h)]), placeTop };
  }
  return { build };
})();
if (typeof module !== 'undefined') module.exports = TEXTS;
