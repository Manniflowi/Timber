/* Holzkarten – App-Logik */
(() => {
  const $ = s => document.querySelector(s);
  const byId = Object.fromEntries(SPECIES.map(s => [s.id, s]));
  const STORE = 'holzkarten.v1';
  const MAX = 3; // Stufe 3 = sicher

  /* ---------- Schutz ---------- */
  // Nicht in fremde Seiten einbetten lassen (Clickjacking): eingebettet bleibt die App leer.
  if (window.top !== window.self) { document.documentElement.textContent = ''; throw new Error('Einbettung blockiert'); }
  // Text immer maskieren, bevor er ins HTML geht
  const esc = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Nur sichere Links (https) zulassen
  const safeUrl = u => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : null; } catch (e) { return null; } };

  /* ---------- Fortschritt ---------- */
  let progress = load();
  function load() {
    // Gespeicherte Daten streng prüfen: nur bekannte Arten, nur ganze Zahlen 0–3
    const clean = { learn: {}, reverse: {} };
    try {
      const raw = localStorage.getItem(STORE);
      if (!raw || raw.length > 4000) return clean;
      const p = JSON.parse(raw);
      for (const mode of ['learn', 'reverse']) {
        const src = p && typeof p[mode] === 'object' ? p[mode] : {};
        for (const id of Object.keys(byId)) {
          const v = src[id];
          if (Number.isInteger(v) && v >= 0 && v <= MAX) clean[mode][id] = v;
        }
      }
    } catch (e) {}
    return clean;
  }
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(progress)); } catch (e) {} };
  const box = (mode, id) => progress[mode][id] || 0;

  /* ---------- SVG-Cache ---------- */
  const cache = {};
  const svg = (kind, sp) => (cache[kind + sp.id] ||= kind === 'disc' ? G.disc(sp) : kind === 'mini' ? G.disc(sp, { mini: true }) : G.leafSVG(sp));

  const groupLabel = sp => sp.group === 'nadel' ? 'Nadelholz' : sp.porig === 'ring' ? 'Laubholz · ringporig' : 'Laubholz · zerstreutporig';
  const groupKey = sp => sp.group === 'nadel' ? 'nadel' : sp.porig;
  const md = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');

  const ICON = {
    blatt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 19C5 10 10 5 19 5c0 9-5 14-14 14z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/><path d="M5 19L14 10" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    nadel: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20L20 4" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M8 16l-3-6M11 13l-2-7M14 10l-1-5M8 16l6 3M11 13l7 2M14 10l5 1" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
    holz: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="12" cy="12" r="5" fill="none" stroke="currentColor" stroke-width="1.4"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/></svg>',
    rinde: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3v18M12 3c-1.5 4 1.5 7 0 10s1.5 5 0 8M18 3v18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    verw: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h13l-3.5-3.5M19 16H6l3.5 3.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  function section(key, title, items, cls = '') {
    if (!items || !items.length) return '';
    return `<div class="sec ${cls}"><h4 class="sec-h">${ICON[key]}${title}</h4><ul>${items.map(t => `<li>${md(t)}</li>`).join('')}</ul></div>`;
  }

  function details(sp, { hideName = false } = {}) {
    const head = hideName
      ? `<div class="sp-head"><div><h3 class="sp-name">Welche Baumart ist das?</h3><p class="sp-latin">Tippen zum Aufdecken</p></div></div>`
      : `<div class="sp-head"><div><h3 class="sp-name">${esc(sp.name)}</h3><p class="sp-latin">${esc(sp.latin)}</p></div><span class="tag" data-g="${groupKey(sp)}">${groupLabel(sp)}</span></div>`;
    return head +
      `<figure class="fig">${svg('disc', sp)}</figure>` +
      `<figure class="fig fig-leaf">${svg('leaf', sp)}</figure>` +
      section(sp.group === 'nadel' ? 'nadel' : 'blatt', sp.group === 'nadel' ? 'Nadeln' : 'Blatt', sp.blatt) +
      section('holz', 'Holz', sp.holz) +
      section('rinde', 'Rinde', sp.rinde) +
      section('verw', 'Verwechslung', sp.verw, 'sec-verw');
  }

  /* Holzring-Motiv für die Vorderseite (für alle Karten gleich) */
  const MOTIF = (() => {
    let d = '';
    for (let i = 1; i <= 11; i++) {
      const r = i * 9.2; let p = '';
      for (let k = 0; k <= 96; k++) { const a = k / 96 * Math.PI * 2; const rr = r * (1 + .02 * Math.sin(5 * a + i) + .012 * Math.sin(9 * a)); p += (k ? 'L' : 'M') + (110 + rr * Math.cos(a)).toFixed(1) + ',' + (110 + rr * Math.sin(a)).toFixed(1); }
      d += p + 'Z';
    }
    return `<svg class="front-motif" viewBox="0 0 220 220" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width=".7" opacity=".55"/></svg>`;
  })();

  /* ---------- Übersicht ---------- */
  /* =====================================================================
     DEIN BAUM – Credits, Lernserie, Welken, Wald
     ===================================================================== */
  const GSTORE = 'holzkarten.garden.v1';
  const FULL = TREE.FULL;
  const RULES = { perRound: 100, reverseBonus: .5, missCost: 3, roundFloor: -30, freeDays: 2, decayPerDay: 10, streakStep: 5, streakMax: 50, treesPerTurbine: 3 };
  // Realistische CO₂-Werte (siehe Quellen im Info-Blatt)
  const CO2 = {
    perTreeKg: 12.5,          // kg CO₂ pro ausgewachsenem Baum und Jahr (Wald-Zentrum Uni Münster, konservativ)
    turbineMW: 4.26,          // Leistung, angelehnt an eine Enercon E-138 EP3
    fullLoadHours: 1900,      // typische Volllaststunden an Land in Deutschland
    avoidedKgPerKWh: .7,      // netto vermiedene Emissionen je kWh Windstrom
    footprintT: 10.3          // CO₂-Fußabdruck pro Person in Deutschland (UBA)
  };
  const turbineT = () => CO2.turbineMW * 1000 * CO2.fullLoadHours * CO2.avoidedKgPerKWh / 1000; // t CO₂ pro Jahr
  const dayStr = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const dayNum = s => { const [y, m, d] = s.split('-').map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  const isDay = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v);
  const isInt = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  const fmt = n => n.toLocaleString('de-DE');

  let garden = loadGarden();
  function loadGarden() {
    const g = { species: null, credits: 0, seed: 1, total: 0, forest: [], streak: 0, lastDay: null, decayThrough: null, turbines: 0 };
    try {
      const raw = localStorage.getItem(GSTORE);
      if (!raw || raw.length > 60000) return g;
      const p = JSON.parse(raw) || {};
      if (p.species && TREE.SP[p.species]) g.species = p.species;
      if (isInt(p.credits, 0, 1e6)) g.credits = p.credits;
      if (isInt(p.seed, 0, 2 ** 31)) g.seed = p.seed;
      if (isInt(p.total, -1e7, 1e7)) g.total = p.total;
      if (isInt(p.streak, 0, 1e5)) g.streak = p.streak;
      if (isDay(p.lastDay)) g.lastDay = p.lastDay;
      if (isDay(p.decayThrough)) g.decayThrough = p.decayThrough;
      if (isInt(p.turbines, 0, 1000)) g.turbines = p.turbines;
      if (Array.isArray(p.forest)) g.forest = p.forest.slice(0, 500).filter(t => t && TREE.SP[t.species] && isInt(t.seed, 0, 2 ** 31) && isDay(t.date)).map(t => ({ species: t.species, seed: t.seed, date: t.date }));
    } catch (e) {}
    g.turbines = Math.min(g.turbines, Math.floor(g.forest.length / RULES.treesPerTurbine));
    return g;
  }
  const saveGarden = () => { try { localStorage.setItem(GSTORE, JSON.stringify(garden)); } catch (e) {} };
  const gapDays = () => garden.lastDay ? dayNum(dayStr()) - dayNum(garden.lastDay) : 0;

  // Lernpause: ab dem 3. Tag ohne Runde welkt der Baum und verliert 10 Credits pro Tag
  function applyDecay() {
    if (!garden.lastDay) return;
    const last = dayNum(garden.lastDay), today = dayNum(dayStr());
    const due = Math.max(0, today - last - RULES.freeDays);
    const done = garden.decayThrough ? Math.max(0, dayNum(garden.decayThrough) - last - RULES.freeDays) : 0;
    const add = due - done;
    if (add > 0) {
      if (garden.species) garden.credits = Math.max(0, garden.credits - RULES.decayPerDay * add);
      garden.decayThrough = dayStr();
      saveGarden();
    }
  }
  const wiltLevel = () => { const g = gapDays(); return g > RULES.freeDays ? clampN((g - RULES.freeDays) / 5, .18, 1) : 0; };
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const activeStreak = () => (garden.lastDay && gapDays() <= 1) ? garden.streak : 0;
  const streakPct = n => Math.min(RULES.streakMax, RULES.streakStep * Math.max(0, n - 1));
  const sceneState = (credits = garden.credits, wilt = wiltLevel()) => ({ species: garden.species, credits, seed: garden.seed, wilt, forest: garden.forest, turbines: garden.turbines });
  const turbinesFree = () => Math.floor(garden.forest.length / RULES.treesPerTurbine) - garden.turbines;
  const fmt1 = n => n.toLocaleString('de-DE', { maximumFractionDigits: 1 });
  function co2Numbers() {
    const forestKg = garden.forest.length * CO2.perTreeKg;
    const windT = garden.turbines * turbineT();
    const totalT = forestKg / 1000 + windT;
    return { forestKg, windT, totalT, people: totalT / CO2.footprintT, share: totalT / CO2.footprintT * 100 };
  }
  function renderCO2() {
    const c = co2Numbers();
    $('#co2-forest').textContent = `${fmt1(c.forestKg)} kg`;
    $('#co2-wind').textContent = `${fmt(Math.round(c.windT))} t`;
    let note;
    if (!c.totalT) note = 'Jeder Baum in deinem Wald bindet rund 12,5 kg CO₂ im Jahr. Dein erster ausgewachsener Baum zählt.';
    else if (c.people >= 1) note = `Zusammen etwa der CO₂-Fußabdruck von ${fmt(Math.round(c.people))} ${Math.round(c.people) === 1 ? 'Person' : 'Menschen'} in Deutschland.`;
    else note = `Zusammen ${fmt1(c.share < .1 ? Math.round(c.share * 100) / 100 : c.share)} % des Jahres-Fußabdrucks einer Person in Deutschland (${fmt1(CO2.footprintT)} t).`;
    $('#co2-note').textContent = note;
  }
  function co2HTML() {
    const t = turbineT(), c = co2Numbers();
    return `<div class="info"><h2>So gerechnet</h2>
      <p>Die Werte sind vorsichtige Schätzungen. Echte Bäume binden je nach Art, Alter und Standort sehr unterschiedlich viel CO₂.</p>
      <h3>Dein Wald</h3>
      <ul class="rules">
        <li>Ausgewachsener Baum: <b>rund ${fmt1(CO2.perTreeKg)} kg CO₂ pro Jahr</b>. Andere Quellen nennen bis knapp 30 kg, junge Bäume binden deutlich weniger.</li>
        <li>Dein Wald: ${garden.forest.length} × ${fmt1(CO2.perTreeKg)} kg = <b>${fmt1(c.forestKg)} kg pro Jahr</b>.</li>
        <li>Für den Fußabdruck einer Person (${fmt1(CO2.footprintT)} t) bräuchte man rund <b>${fmt(Math.round(CO2.footprintT * 1000 / CO2.perTreeKg))} Bäume</b>.</li>
      </ul>
      <h3>Deine Windräder</h3>
      <ul class="rules">
        <li>Vorbild: Anlage mit <b>${CO2.turbineMW.toLocaleString('de-DE')} MW</b> (Enercon E-138 EP3), eiförmige Gondel, grüne Turmringe.</li>
        <li>${fmt(CO2.fullLoadHours)} Volllaststunden → <b>${fmt(Math.round(CO2.turbineMW * CO2.fullLoadHours))} MWh Strom pro Jahr</b>.</li>
        <li>Rund ${fmt1(CO2.avoidedKgPerKWh)} kg CO₂ vermieden je kWh → <b>${fmt(Math.round(t))} t CO₂ pro Jahr und Windrad</b>, so viel wie rund ${fmt(Math.round(t * 1000 / CO2.perTreeKg / 1000) * 1000)} Bäume.</li>
        <li>Je ${RULES.treesPerTurbine} ausgewachsene Bäume kannst du ein Windrad bauen.</li>
      </ul>
      <h3>Quellen</h3>
      <ul class="src">
        <li><a href="https://www.waldwissen.net/de/lebensraum-wald/klima-und-umwelt/klimawandel-und-co2/kohlenstoffspeicher-baum" target="_blank" rel="noopener noreferrer">waldwissen.net – Kohlenstoffspeicher Baum</a></li>
        <li><a href="https://www.wald-und-holz.nrw.de/fileadmin/Wald_in_NRW/Teil_3_-_Der_Waldspeicher.pdf" target="_blank" rel="noopener noreferrer">Wald und Holz NRW – Der Waldspeicher</a></li>
        <li><a href="https://enercon.de/en/turbines/e-138-ep3" target="_blank" rel="noopener noreferrer">Hersteller-Datenblatt E-138 EP3</a></li>
        <li><a href="https://www.umweltbundesamt.de/publikationen/emissionsbilanz-erneuerbarer-energietraeger-2023" target="_blank" rel="noopener noreferrer">Umweltbundesamt – Emissionsbilanz erneuerbarer Energieträger</a></li>
        <li><a href="https://www.topagrar.com/energie/news/windkraft-reduziert-treibhausgase-erheblich-13066067.html" target="_blank" rel="noopener noreferrer">topagrar – Vermiedene Emissionen durch Windkraft an Land</a></li>
        <li><a href="https://www.umweltbundesamt.de/node/88592" target="_blank" rel="noopener noreferrer">Umweltbundesamt – Treibhausgasemissionen pro Person</a></li>
      </ul></div>`;
  }
  let newTurbine = false;
  function buildTurbine() {
    if (turbinesFree() <= 0) return;
    garden.turbines++;
    saveGarden();
    newTurbine = true;
    renderGarden();
    newTurbine = false;
  }

  function renderGarden() {
    applyDecay();
    if (garden.species && garden.credits >= FULL) autoPlant();
    const sp = garden.species && byId[garden.species];
    const last = garden.forest.length ? byId[garden.forest[garden.forest.length - 1].species] : null;
    const st = TREE.stage(garden.credits);
    $('#garden-scene').innerHTML = TREE.scene(sceneState(), { newTurbine });
    $('#garden-name').textContent = sp ? `Deine ${sp.name}` : 'Dein Baum';
    $('#garden-stage').textContent = sp ? (st.next ? st.name : `${st.name} · ${TREE.SP[garden.species].fruitName}`) : 'Noch keine Baumart gewählt';
    $('#garden-credits').textContent = fmt(garden.credits);
    const done = garden.credits >= FULL;
    $('#garden-bar').style.width = (sp ? (done ? 100 : st.progress * 100) : 0) + '%';
    $('#garden-next').textContent = !sp
      ? (last ? `Deine ${last.name} steht jetzt im Wald. Welcher Baum kommt als Nächstes?` : 'Wähle eine Baumart. Jede Lernrunde lässt sie wachsen.') + (garden.credits ? ` ${fmt(garden.credits)} Credits warten schon.` : '')
      : `Noch ${fmt(st.next - garden.credits)} Credits bis „${st.nextName}“`;
    const chips = [];
    const n = activeStreak();
    if (n >= 2) chips.push(`<span class="chip chip-streak">${FLAME}${n} Tage in Folge · +${streakPct(n)} %</span>`);
    const w = wiltLevel();
    if (sp && w > 0) chips.push(`<span class="chip chip-wilt">Welkt seit ${gapDays() - RULES.freeDays} ${gapDays() - RULES.freeDays === 1 ? 'Tag' : 'Tagen'} · heute lernen!</span>`);
    if (garden.forest.length) chips.push(`<span class="chip">Wald: ${garden.forest.length} ${garden.forest.length === 1 ? 'Baum' : 'Bäume'}</span>`);
    if (garden.turbines) chips.push(`<span class="chip">${garden.turbines} ${garden.turbines === 1 ? 'Windrad' : 'Windräder'}</span>`);
    const toNext = RULES.treesPerTurbine - (garden.forest.length % RULES.treesPerTurbine);
    if (turbinesFree() <= 0) chips.push(`<span class="chip chip-soft">Noch ${toNext} ${toNext === 1 ? 'Baum' : 'Bäume'} bis zum ${garden.turbines ? 'nächsten ' : ''}Windrad</span>`);
    $('#garden-meta').innerHTML = chips.join('');
    const btn = $('#garden-action');
    btn.hidden = !!sp;
    btn.textContent = last ? 'Nächsten Baum wählen' : 'Baumart wählen';
    const free = turbinesFree();
    $('#garden-wind').hidden = free <= 0;
    $('#garden-wind-label').textContent = free > 1 ? `Windrad bauen (${free} frei)` : 'Windrad bauen';
    renderCO2();
  }
  const FLAME = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.4 1.3-3.9 2.5-5 .1 1.6.8 2.7 2 3.2C11 9 11.2 5.8 12 3z" fill="currentColor"/></svg>';

  function pickerHTML() {
    const ids = Object.keys(TREE.SP);
    return `<div class="info picker"><h2>Welcher Baum soll wachsen?</h2>
      <p>Jede Lernrunde bringt Credits. Bei ${fmt(FULL)} Credits ist dein Baum ausgewachsen und trägt Früchte.</p>
      <div class="pick-grid">${ids.map(id => `<button class="pick" data-pick="${id}"><span class="pick-scene">${TREE.preview(id)}</span><span class="pick-name">${esc(byId[id].name)}</span><span class="pick-fruit">trägt ${esc(TREE.SP[id].fruitName)}</span></button>`).join('')}</div></div>`;
  }
  function choose(id) {
    if (!TREE.SP[id]) return;
    garden.species = id;
    garden.seed = (Math.random() * 2 ** 31) >>> 0;
    saveGarden(); closeSheet(); renderGarden();
  }
  // Fertiger Baum (1.500 Credits) wandert automatisch in den Wald, Überschuss geht an den nächsten
  let pendingPick = false;
  function autoPlant() {
    if (!garden.species || garden.credits < FULL) return null;
    const done = { species: garden.species, seed: garden.seed };
    garden.forest.push({ ...done, date: dayStr() });
    garden.credits -= FULL;
    garden.species = null;
    pendingPick = true;
    saveGarden();
    return done;
  }

  // Credits einer abgeschlossenen Runde
  function settleRound() {
    applyDecay();
    const base = Math.round(S.firstHit / S.total * RULES.perRound);
    const modeBonus = S.mode === 'reverse' ? Math.round(base * RULES.reverseBonus) : 0;
    const today = dayStr();
    let streak = garden.streak;
    if (garden.lastDay !== today) streak = (garden.lastDay && dayNum(today) - dayNum(garden.lastDay) === 1) ? streak + 1 : 1;
    const pct = streakPct(streak);
    const streakBonus = Math.round((base + modeBonus) * pct / 100);
    const penalty = RULES.missCost * S.misses;
    const raw = base + modeBonus + streakBonus - penalty;
    const gain = Math.max(RULES.roundFloor, raw);
    const before = garden.credits;
    garden.credits = Math.max(0, before + gain);
    garden.total += gain; garden.streak = streak; garden.lastDay = today; garden.decayThrough = today;
    const tree = garden.species ? { species: garden.species, seed: garden.seed } : null;
    const finished = autoPlant();
    saveGarden();
    return { base, modeBonus, streak, pct, streakBonus, penalty, gain, raw, before, after: finished ? FULL : garden.credits, carry: garden.credits, tree, finished };
  }

  let growAnim = 0;
  function animateGrowth(from, to, tree) {
    cancelAnimationFrame(growAnim);
    const slot = document.getElementById('done-tree');
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!slot || !tree) return;
    if (reduce || from === to) { slot.innerHTML = TREE.treeOnly(tree.species, to, tree.seed, 0).svg; return; }
    const t0 = performance.now(), dur = 1600; let lastDraw = 0;
    const step = now => {
      const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3);
      if (now - lastDraw > 40 || t === 1) { slot.innerHTML = TREE.treeOnly(tree.species, Math.round(from + (to - from) * e), tree.seed, 0).svg; lastDraw = now; }
      if (t < 1) growAnim = requestAnimationFrame(step);
    };
    growAnim = requestAnimationFrame(step);
  }
  function countUp(el, to) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sign = v => (v > 0 ? '+' : v < 0 ? '−' : '±') + fmt(Math.abs(v));
    if (reduce) { el.textContent = sign(to) + ' Credits'; return; }
    const t0 = performance.now(), dur = 1300;
    const step = now => { const t = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - t, 3); el.textContent = sign(Math.round(to * e)) + ' Credits'; if (t < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  function renderHome() {
    renderGarden();
    for (const mode of ['learn', 'reverse']) {
      const meter = document.querySelector(`[data-meter="${mode}"]`);
      const order = [...SPECIES].sort((a, b) => box(mode, b.id) - box(mode, a.id));
      meter.innerHTML = order.map(s => `<i data-b="${box(mode, s.id)}"></i>`).join('');
      const sure = SPECIES.filter(s => box(mode, s.id) >= MAX).length;
      const seen = SPECIES.filter(s => progress[mode][s.id] != null).length;
      document.querySelector(`[data-stat="${mode}"]`).textContent =
        seen === 0 ? 'Noch nicht begonnen · 15 Karten' : `${sure} von 15 sicher · ${seen} geübt`;
    }
    const groups = [['ring', 'Laubholz · ringporig'], ['zerstreut', 'Laubholz · zerstreutporig'], ['nadel', 'Nadelholz']];
    $('#species-list').innerHTML = groups.map(([k, t]) => {
      const list = SPECIES.filter(s => groupKey(s) === k);
      return `<h3 class="group-h">${t}</h3><div class="group">${list.map(s => {
        const b = Math.max(box('learn', s.id), box('reverse', s.id));
        return `<button class="row" data-sp="${s.id}"><span class="row-thumb">${svg('mini', s)}</span><span class="row-txt"><span class="row-name">${esc(s.name)}</span><span class="row-latin">${esc(s.latin)}</span></span><span class="dots" aria-label="Lernstand ${b} von 3">${[1, 2, 3].map(i => `<i class="${b >= i ? 'on' : ''}"></i>`).join('')}</span><svg class="chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
      }).join('')}</div>`;
    }).join('');
  }

  function show(id) {
    for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== id;
  }

  /* ---------- Lernrunde ---------- */
  let S = null;

  function startSession(mode) {
    const shuffled = [...SPECIES].map(s => ({ s, k: box(mode, s.id) + Math.random() * .9 })).sort((a, b) => a.k - b.k).map(o => o.s.id);
    S = { mode, queue: shuffled, total: shuffled.length, done: 0, missed: new Set(), misses: 0, firstHit: 0, card: null, flipped: false, busy: false };
    $('#study-mode').textContent = mode === 'learn' ? 'Lernen' : 'Umgekehrt';
    show('study');
    nextCard();
  }

  function updateBar() {
    $('#study-count').textContent = `${Math.min(S.done + 1, S.total)} / ${S.total}`;
    $('#study-bar').style.width = (S.done / S.total * 100) + '%';
  }

  function buildCard(sp) {
    const el = document.createElement('div');
    el.className = 'card enter flat';
    const num = `${S.done + 1}`.padStart(2, '0');
    let front, back;
    if (S.mode === 'learn') {
      front = `<div class="face-front">${MOTIF}<span class="front-num">${num}</span><h2 class="front-name">${esc(sp.name)}</h2><span class="front-hint"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M18 3v4h-4M6 21v-4h4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>Merkmale abrufen, dann umdrehen</span></div>`;
      back = `<div class="scroll">${details(sp)}</div>`;
    } else {
      front = `<div class="scroll">${details(sp, { hideName: true })}</div>`;
      back = `<div class="answer">${MOTIF}<span class="sp-latin">Lösung</span><h2 class="front-name">${esc(sp.name)}</h2><p class="answer-latin">${esc(sp.latin)}</p><span class="tag answer-tag" data-g="${groupKey(sp)}">${groupLabel(sp)}</span></div>`;
    }
    el.innerHTML = `<span class="swipe-flag miss">Nicht gewusst</span><span class="swipe-flag hit">Gewusst</span>
      <div class="card-inner"><div class="face front" role="button" tabindex="0" aria-label="Karte umdrehen">${front}</div><div class="face back">${back}</div></div>`;
    el.querySelector('.front').addEventListener('click', flip);
    el.querySelector('.front').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flip(); } });
    attachSwipe(el);
    return el;
  }

  function nextCard() {
    if (!S.queue.length) return finish();
    updateBar();
    const sp = byId[S.queue[0]];
    const el = buildCard(sp);
    $('#deck').appendChild(el);
    S.card = el; S.flipped = false; S.busy = false;
    $('#btn-flip').hidden = false; $('#rate').hidden = true;
    $('#btn-flip').textContent = S.mode === 'learn' ? 'Umdrehen' : 'Aufdecken';
    el.addEventListener('animationend', () => el.classList.remove('enter'), { once: true });
  }

  function flip() {
    if (!S || S.flipped || S.busy) return;
    S.flipped = true;
    const el = S.card;
    el.classList.remove('enter', 'flat');
    void el.offsetWidth; // 3D erst zum Umdrehen einschalten
    el.classList.add('flipped');
    const settle = () => { if (S && S.card === el) el.classList.add('settled'); };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) settle(); else setTimeout(settle, 620);
    $('#btn-flip').hidden = true; $('#rate').hidden = false;
  }

  function rate(hit) {
    if (!S || !S.flipped || S.busy) return;
    S.busy = true;
    const id = S.queue.shift();
    if (hit) {
      progress[S.mode][id] = Math.min(MAX, box(S.mode, id) + 1);
      if (!S.missed.has(id)) S.firstHit++;
      S.done++;
    } else {
      progress[S.mode][id] = 0;
      S.misses++;
      S.missed.add(id);
      S.queue.splice(Math.min(3, S.queue.length), 0, id);
    }
    save();
    const el = S.card;
    el.style.transition = 'transform .38s cubic-bezier(.4,0,.6,1), opacity .38s';
    el.style.transform = `translateX(${hit ? 125 : -125}%) rotate(${hit ? 10 : -10}deg)`;
    el.style.opacity = '0';
    setTimeout(() => el.remove(), 400);
    setTimeout(nextCard, 140);
  }

  function attachSwipe(el) {
    let x0 = 0, y0 = 0, dx = 0, mode = null, pid = null;
    const flags = { hit: el.querySelector('.swipe-flag.hit'), miss: el.querySelector('.swipe-flag.miss') };
    el.addEventListener('pointerdown', e => {
      if (!S || !S.flipped || S.busy || S.card !== el) return;
      x0 = e.clientX; y0 = e.clientY; dx = 0; mode = 'pending'; pid = e.pointerId;
    });
    el.addEventListener('pointermove', e => {
      if (mode === null || e.pointerId !== pid) return;
      const mx = e.clientX - x0, my = e.clientY - y0;
      if (mode === 'pending') {
        if (Math.abs(mx) > 10 && Math.abs(mx) > Math.abs(my) * 1.3) { mode = 'drag'; el.setPointerCapture(pid); el.style.transition = 'none'; }
        else if (Math.abs(my) > 10) { mode = null; return; }
        else return;
      }
      dx = mx;
      el.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`;
      flags.hit.style.opacity = Math.max(0, Math.min(1, dx / 90));
      flags.miss.style.opacity = Math.max(0, Math.min(1, -dx / 90));
    });
    const end = () => {
      if (mode === 'drag') {
        if (Math.abs(dx) > 100) rate(dx > 0);
        else { el.style.transition = 'transform .45s cubic-bezier(.34,1.36,.64,1)'; el.style.transform = ''; flags.hit.style.opacity = 0; flags.miss.style.opacity = 0; }
      }
      mode = null;
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
  }

  /* Freche Sprüche fürs Rundenende – nach Ergebnis sortiert */
  const QUIPS = {
    perfect: [
      'Alles gewusst. Du bist offiziell härter als Hainbuche.',
      '15 von 15. Der Förster will dein Autogramm.',
      'Fehlerfrei. Selbst die Eiche ist neidisch, und die hat 300 Jahre Vorsprung.',
      'Null Fehler. Du erkennst Holz schneller als jeder Specht.',
      'Makellos. Ab jetzt flüstert dir das Holz die Antworten zu.',
      'Volltreffer bei jeder Karte. Du bist das Kernholz dieses Kurses.',
      'Perfekt. Die Prüfung sollte eher Angst vor dir haben.',
      'Deutlicher als das 7:1 gegen Brasilien 2014.',
      'Fehlerfrei und pünktlich – damit bist du der Deutschen Bahn meilenweit voraus.',
      'Usain Bolt brauchte 9,58 Sekunden für 100 Meter. Du für 15 Holzarten gefühlt weniger.'
    ],
    good: [
      'Stark! Noch ein paar Jahresringe, dann bist du unfällbar.',
      'Läuft wie geschmiert – fast so glatt wie Buchenrinde.',
      'Sehr solide. Du wächst schneller als eine Pappel.',
      'Gut gemacht. Die paar Fehler sind nur Markflecken.',
      'Fast perfekt. Der Rest wächst noch nach.',
      'Ordentlich abgeräumt. Nächste Runde fällst du die letzten Fehler.',
      'Bob Ross würde sagen: Das sind keine Fehler, nur fröhliche kleine Unfälle.',
      'Newton brauchte einen Apfel auf den Kopf. Dir reichen ein paar Karteikarten.',
      'Besser als der BER: fast fertig und ohne neun Jahre Verspätung.',
      'Carlowitz hat 1713 die Nachhaltigkeit erfunden. Dein Holzwissen ist auf dem besten Weg dahin.'
    ],
    mid: [
      'Okay, das war eher Splint als Kern. Nochmal!',
      'Halbe Miete. Die andere Hälfte steht noch im Wald.',
      'Du bist auf dem Holzweg – aber immerhin in die richtige Richtung.',
      'Nicht schlecht für einen Setzling. Jetzt wird gewachsen.',
      'Ein paar Äste fehlen noch. Nächste Runde sägen wir sie dran.',
      'Mittelprächtig. Auch Eichen haben mal als Eichel angefangen.',
      'Du steckst fest wie die Ever Given im Suezkanal. Die kam nach sechs Tagen auch wieder frei.',
      'Halb fertig – das kennt Stuttgart 21 auch. Du bist aber deutlich schneller.',
      'Darwin schrieb über seinen ersten Stammbaum „I think“. Bei dir ist es noch eher „I guess“.',
      'Goethe hat ein ganzes Gedicht über ein Ginkgoblatt geschrieben. Du schaffst erst mal Eiche und Buche.'
    ],
    low: [
      'Autsch, das war ein Kahlschlag. Aber Wald wächst nach!',
      'Gerade siehst du den Wald vor lauter Bäumen nicht. Nochmal!',
      'Holz ist geduldig. Du darfst es auch sein. Nächste Runde!',
      'Da war wohl der Borkenkäfer im Kopf. Abschütteln und weiter.',
      'Noch kein Holzprofi – aber auch kein Holzkopf. Weiter geht’s!',
      'Eine Douglasie braucht 40 Jahre bis zur Ernte. Du schaffst das schneller.',
      'Das war Orkan Lothar für dein Holzwissen. Der Wald hat sich davon auch erholt.',
      'Vorrunden-Aus wie die Nationalmannschaft 2018. Die Revanche gibt’s in der nächsten Runde.',
      'Luther hätte angeblich noch ein Apfelbäumchen gepflanzt. Du lernst einfach noch eine Runde.',
      'Selbst Tolkiens Ents brauchen ewig für eine Entscheidung. Lass dir Zeit.',
      'Robin Hood hat sich im Sherwood Forest bestimmt auch mal verlaufen.'
    ]
  };
  function pickQuip(tier) {
    const list = QUIPS[tier], key = 'holzkarten.lastQuip';
    let last = -1; try { last = parseInt(localStorage.getItem(key), 10); } catch (e) {}
    let i = Math.floor(Math.random() * list.length);
    if (i === last && list.length > 1) i = (i + 1) % list.length;
    try { localStorage.setItem(key, String(i)); } catch (e) {}
    return list[i];
  }

  function finish() {
    const total = S.total, first = S.firstHit, pct = first / total;
    const R = settleRound();
    const bgForest = R.finished ? garden.forest.slice(0, -1) : garden.forest;
    $('#done-scene').innerHTML = TREE.scene(R.tree ? { species: R.tree.species, credits: R.before, seed: R.tree.seed, wilt: 0, forest: bgForest, turbines: garden.turbines } : sceneState(), { slot: 'done-tree' });
    const delta = $('#done-delta');
    delta.dataset.sign = R.gain >= 0 ? 'plus' : 'minus';
    delta.classList.remove('pop'); void delta.offsetWidth; delta.classList.add('pop');
    countUp(delta, R.gain);
    // Stufenwechsel
    const s0 = TREE.stage(R.before), s1 = TREE.stage(R.after), chip = $('#done-stage');
    chip.hidden = true;
    if (R.finished) {
      chip.textContent = 'Ausgewachsen! Er zieht in deinen Wald';
      chip.dataset.dir = 'up';
      chip.hidden = false;
    } else if (R.tree && s1.idx !== s0.idx) {
      chip.textContent = s1.idx > s0.idx ? `Neue Stufe: ${s1.name}` : `Geschrumpft auf: ${s1.name}`;
      chip.dataset.dir = s1.idx > s0.idx ? 'up' : 'down';
      chip.hidden = false;
    }
    const row = (label, val, cls = '') => `<li class="${cls}"><span>${label}</span><b>${val > 0 ? '+' : val < 0 ? '−' : '±'}${fmt(Math.abs(val))}</b></li>`;
    $('#done-ledger').innerHTML =
      row(`${first} von ${total} beim ersten Versuch`, R.base) +
      (R.modeBonus ? row('Umgekehrt-Modus ×1,5', R.modeBonus) : '') +
      (R.streakBonus ? row(`Lernserie ${R.streak} Tage · +${R.pct} %`, R.streakBonus) : '') +
      (R.penalty ? row(`${S.misses} ${S.misses === 1 ? 'Fehler' : 'Fehler'} × −${RULES.missCost}`, -R.penalty, 'neg') : '') +
      (R.raw < RULES.roundFloor ? row('Mindestgrenze pro Runde', RULES.roundFloor - R.raw) : '') +
      row(R.tree ? 'Gesamt für deinen Baum' : 'Gesamt (wartet auf deinen Setzling)', R.gain, 'sum');
    const tier = pct === 1 ? 'perfect' : pct >= .66 ? 'good' : pct >= .33 ? 'mid' : 'low';
    $('#done-h').textContent = { perfect: 'Alles auf Anhieb gewusst', good: 'Starke Runde', mid: 'Runde geschafft', low: 'Runde überlebt' }[tier];
    const q = $('#done-quip');
    q.textContent = pickQuip(tier);
    q.dataset.tier = tier;
    q.classList.remove('pop'); void q.offsetWidth; q.classList.add('pop');
    $('#done-p').textContent = (R.finished ? `Deine ${byId[R.finished.species].name} trägt ${TREE.SP[R.finished.species].fruitName} und steht ab jetzt in deinem Wald.${R.carry ? ` ${fmt(R.carry)} Credits nimmst du mit zum nächsten Baum.` : ''} ` : '') +
      (S.missed.size ? `${S.missed.size} ${S.missed.size === 1 ? 'Art kommt' : 'Arten kommen'} in der nächsten Runde zuerst dran.` : '');
    show('done');
    $('#done').scrollTop = 0;
    setTimeout(() => animateGrowth(R.before, R.after, R.tree), 350);
  }

  function closeStudy() {
    $('#deck').innerHTML = '';
    S = null;
    renderHome();
    show('home');
    if (pendingPick && !garden.species) { pendingPick = false; setTimeout(() => openSheet(pickerHTML(), 'Baumart wählen'), 450); }
  }

  /* ---------- Sheet ---------- */
  function openSheet(html, label) {
    $('#sheet-body').innerHTML = html;
    $('#sheet-body').scrollTop = 0;
    $('#sheet').querySelector('.sheet').setAttribute('aria-label', label);
    $('#sheet').hidden = false;
    $('#sheet').classList.remove('closing');
    $('#sheet .sheet-close').focus({ preventScroll: true });
  }
  function closeSheet() {
    const w = $('#sheet'); if (w.hidden) return;
    w.classList.add('closing');
    setTimeout(() => { w.hidden = true; w.classList.remove('closing'); }, 280);
  }

  function infoHTML() {
    return `<div class="info">
      <h2 id="sheet-title">Quellen &amp; Hinweise</h2>
      <p>Holz, Rinde, Frischholz und Verwechslungen stammen aus den Praktikumsskripten. Blatt- und Nadelmerkmale stehen nicht im Skript und sind aus Forst- und Uni-Quellen ergänzt.</p>
      <p>Zur Bestimmung zuerst das Holz ansehen, die Rinde nur, wenn das Holz nicht reicht. „Hart“ heißt: mit dem Fingernagel kaum ritzbar.</p>
      <h3>Farben im Querschnitt</h3>
      <ul class="legend">
        <li><i class="lg-kern"></i>Kernholz: tot, kein Wassertransport</li>
        <li><i class="lg-splint"></i>Splintholz: leitet Wasser</li>
        <li><i class="lg-kambium"></i>Kambium: Zellteilung, bildet Holz und Bast</li>
        <li><i class="lg-bast"></i>Bast: leitet Zucker</li>
        <li><i class="lg-borke"></i>Borke: Schutzschicht (Bast und Borke bilden die Rinde)</li>
      </ul>
      <h3>So wächst dein Baum</h3>
      <ul class="rules">
        <li>Bis zu <b>100 Credits</b> pro Runde – je mehr Arten beim ersten Versuch sitzen, desto mehr.</li>
        <li><b>Umgekehrt-Modus ×1,5</b>, weil er schwerer ist.</li>
        <li><b>Lernserie:</b> +5 % pro Tag in Folge, höchstens +50 %.</li>
        <li><b>Jeder Fehler kostet 3 Credits</b>, eine Runde aber nie mehr als 30.</li>
        <li><b>Lernpause:</b> Ab dem 3. Tag ohne Runde welkt der Baum und verliert 10 Credits pro Tag.</li>
        <li>Bei <b>${fmt(FULL)} Credits</b> trägt er Früchte und zieht automatisch in deinen Wald im Hintergrund. Übrige Credits gehen an den nächsten Baum.</li>
        <li>Je <b>3 ausgewachsene Bäume</b> kannst du ein Windrad bauen.</li>
        <li>Nur abgeschlossene Runden zählen.</li>
      </ul>
      <h3>Quellen</h3>
      <ul class="src">${SOURCES.map(s => { const u = s.u && safeUrl(s.u); return `<li>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(s.t)}</a>` : esc(s.t)}${s.note ? `<small>${esc(s.note)}</small>` : ''}</li>`; }).join('')}</ul>
      <button class="btn btn-wide btn-reset" id="reset">Lernstand zurücksetzen</button>
      <button class="btn btn-wide btn-reset" id="reset-garden">Baum und Wald zurücksetzen</button>
    </div>`;
  }

  /* ---------- Ereignisse ---------- */
  document.addEventListener('click', e => {
    const m = e.target.closest('[data-mode]'); if (m) return startSession(m.dataset.mode);
    const r = e.target.closest('[data-sp]');
    if (r) { const sp = byId[r.dataset.sp]; return openSheet(details(sp), sp.name); }
    if (e.target.closest('[data-close]')) return closeSheet();
    const pk = e.target.closest('[data-pick]'); if (pk) return choose(pk.dataset.pick);
    if (e.target.closest('#garden-wind')) return buildTurbine();
    if (e.target.closest('#garden-co2')) return openSheet(co2HTML(), 'CO₂-Bilanz');
    const ga = e.target.closest('#garden-action');
    if (ga) return openSheet(pickerHTML(), 'Baumart wählen');
    if (e.target.closest('#reset-garden')) {
      if (confirm('Baum, Credits und Wald löschen? Das lässt sich nicht rückgängig machen.')) { garden = { species: null, credits: 0, seed: 1, total: 0, forest: [], streak: 0, lastDay: null, decayThrough: null, turbines: 0 }; saveGarden(); renderHome(); closeSheet(); }
      return;
    }
    if (e.target.closest('#reset')) {
      if (confirm('Lernstand für beide Modi auf null setzen?')) { progress = { learn: {}, reverse: {} }; save(); renderHome(); closeSheet(); }
    }
  });
  $('#open-info').addEventListener('click', () => openSheet(infoHTML(), 'Quellen und Hinweise'));
  $('#btn-flip').addEventListener('click', flip);
  $('#btn-hit').addEventListener('click', () => rate(true));
  $('#btn-miss').addEventListener('click', () => rate(false));
  $('#study-close').addEventListener('click', closeStudy);
  $('#done-again').addEventListener('click', () => startSession(S ? S.mode : 'learn'));
  $('#done-home').addEventListener('click', closeStudy);

  document.addEventListener('keydown', e => {
    if (!$('#sheet').hidden) { if (e.key === 'Escape') closeSheet(); return; }
    if (!S || $('#study').hidden) return;
    if (e.key === 'Escape') return closeStudy();
    if (!S.flipped && (e.key === ' ' || e.key === 'Enter') && e.target === document.body) { e.preventDefault(); flip(); }
    else if (S.flipped && e.key === 'ArrowRight') rate(true);
    else if (S.flipped && e.key === 'ArrowLeft') rate(false);
  });

  renderHome();
  // Beim Zurückkehren in die App (z. B. am nächsten Tag) Welken neu berechnen
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('#home').hidden) renderGarden(); });
  // Tageszeit: Himmel alle 5 Minuten nachführen
  setInterval(() => { if (!document.hidden && !$('#home').hidden) renderGarden(); }, 5 * 60 * 1000);

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();
