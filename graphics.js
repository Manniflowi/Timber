/* Holzkarten – Grafiken
   Alle Illustrationen werden als SVG aus den Artmerkmalen gezeichnet (keine Bilddateien, läuft offline). */

const G = (() => {
  /* ---------- Helfer ---------- */
  const TAU = Math.PI * 2;
  const f1 = n => Math.round(n * 10) / 10;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const angDiff = (a, b) => { let d = (a - b) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };

  function hashSeed(str) { let h = 2166136261; for (const c of str) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgb2hex(r) { return '#' + r.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join(''); }
  function mix(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); }
  const lighten = (c, t) => mix(c, '#ffffff', t);
  const darken = (c, t) => mix(c, '#000000', t);

  function closedPath(pts) { return 'M' + pts.map(p => f1(p[0]) + ',' + f1(p[1])).join('L') + 'Z'; }
  function openPath(pts) { return 'M' + pts.map(p => f1(p[0]) + ',' + f1(p[1])).join('L'); }

  let uid = 0;
  const nid = p => p + (++uid);

  /* =====================================================================
     STAMMSCHEIBE (Querschnitt) mit Schichten, Lupe und Beschriftung
     ===================================================================== */
  function disc(sp, opt = {}) {
    const mini = !!opt.mini;
    const w = sp.wood, b = sp.bark;
    const R = 104, cx = mini ? 110 : 116, cy = mini ? 110 : 124;
    const rand = rng(hashSeed(sp.id));
    const Rb0 = R * (1 - b.t);
    const bastT = R * .042, kambT = R * .016;
    const Rbi = Rb0 - bastT;            // Bast innen
    const Rk = Rbi - kambT / 2;         // Kambium-Mitte
    const Rw = Rbi - kambT;             // Holz außen

    // Spannrückigkeit / Welligkeit wirkt auf alle Schichten
    const waveA = w.wavy || 0, waveK = w.waveK || 8, wavePh = rand() * TAU;
    const wob = (r, th) => 1 + waveA * Math.sin(waveK * th + wavePh) * (r / R) + .006 * Math.sin(3 * th + wavePh * 2);

    // Exzentrischer Kern (Lärche)
    const ox = -(w.ecc || 0) * Rw * .9, oy = (w.ecc || 0) * Rw * .35;
    const woodPt = (r, th) => {
      const k = 1 - clamp(r / Rw, 0, 1);
      const rr = r * wob(r, th);
      return [cx + ox * k + rr * Math.cos(th), cy + oy * k + rr * Math.sin(th)];
    };
    const ringPts = (rFn, n = 200) => { const a = []; for (let i = 0; i < n; i++) { const th = i / n * TAU; a.push(woodPt(rFn(th), th)); } return a; };
    const layerPts = (rFn, n = 240) => { const a = []; for (let i = 0; i < n; i++) { const th = i / n * TAU; const r = rFn(th) * wob(rFn(th), th); a.push([cx + r * Math.cos(th), cy + r * Math.sin(th)]); } return a; };

    // Holzstrahlen-Winkel (für Einbuchtungen)
    const rayAngles = [];
    if (w.rays === 'broad' || w.rays === 'medium') {
      const n = w.rayN || 30;
      for (let i = 0; i < n; i++) rayAngles.push(i / n * TAU + (rand() - .5) * (TAU / n) * .7);
    }
    const dipAmt = w.dip ? (sp.id === 'schwarzerle' ? 3.2 : 1.7) : 0;

    // Jahrringe
    const n = w.rings;
    const widths = []; let sum = 0;
    for (let i = 0; i < n; i++) { const v = (1.3 - .55 * i / n) * (1 + (rand() - .5) * .5); widths.push(v); sum += v; }
    const ringR = []; let acc = 0;
    for (let i = 0; i < n; i++) { acc += widths[i]; ringR.push(acc / sum * Rw * .935); }
    const ringFn = (i) => (th) => {
      let r = ringR[i];
      if (dipAmt) for (const a of rayAngles) { const d = angDiff(th, a); if (Math.abs(d) < .12) r -= dipAmt * Math.exp(-((d / .028) ** 2)) * (r / Rw + .2); }
      return r;
    };

    const id = nid('d');
    let s = '';
    s += `<defs>
      <filter id="${id}sh" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#1b140c" flood-opacity=".18"/></filter>
      <clipPath id="${id}wc"><path d="${closedPath(layerPts(() => Rw))}"/></clipPath>
      <radialGradient id="${id}sheen" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".08"/></radialGradient>
    </defs>`;

    s += `<g filter="url(#${id}sh)">`;

    /* --- Borke --- */
    const bR = borkeFn(b, R, Rb0, rand);
    const outer = []; for (let i = 0; i < 360; i++) { const th = i / 360 * TAU; const r = bR(th) * wob(R, th); outer.push([cx + r * Math.cos(th), cy + r * Math.sin(th)]); }
    const bastOuter = layerPts(() => Rb0);
    s += `<path d="${closedPath(outer)}" fill="${b.color}"/>`;
    // Rindenschichtung (Kork-Einlagerungen, Schuppen)
    const barkClip = nid('bc');
    s += `<clipPath id="${barkClip}"><path d="${closedPath(outer)}"/></clipPath><g clip-path="url(#${barkClip})">`;
    if (b.layers) {
      for (const k of [.3, .58, .82]) s += `<path d="${closedPath(layerPts(() => Rb0 + (R - Rb0) * k))}" fill="none" stroke="${b.layers}" stroke-width="${mini ? 1.6 : 2}" opacity=".9"/>`;
    }
    if (b.style === 'scaly' || b.style === 'plates') {
      s += `<path d="${closedPath(layerPts(() => Rb0 + (R - Rb0) * .5))}" fill="none" stroke="${b.dark}" stroke-width=".7" opacity=".5"/>`;
    }
    if (b.style === 'white') {
      s += `<path d="${closedPath(layerPts(() => Rb0 + (R - Rb0) * .5))}" fill="none" stroke="#D9D4C8" stroke-width=".5"/>`;
      for (let i = 0; i < 26; i++) {
        const a = rand() * TAU, l = .03 + rand() * .07;
        s += `<path d="M${f1(cx + (R - 1.3) * Math.cos(a))},${f1(cy + (R - 1.3) * Math.sin(a))}A${R - 1.3},${R - 1.3} 0 0 1 ${f1(cx + (R - 1.3) * Math.cos(a + l))},${f1(cy + (R - 1.3) * Math.sin(a + l))}" stroke="${b.dark}" stroke-width="${1.6 + rand() * 1.4}" fill="none" stroke-linecap="round"/>`;
      }
    }
    s += `</g>`;
    s += `<path d="${closedPath(outer)}" fill="none" stroke="${b.style === 'white' ? '#C9C3B5' : b.dark}" stroke-width=".8" stroke-linejoin="round"/>`;

    /* --- Bast + Kambium --- */
    s += `<path d="${closedPath(bastOuter)}" fill="${b.bast || '#E7A9BA'}"/>`;
    s += `<path d="${closedPath(layerPts(() => Rk))}" fill="none" stroke="#4FAF63" stroke-width="${kambT + .4}"/>`;

    /* --- Holz --- */
    s += `<g clip-path="url(#${id}wc)">`;
    s += `<path d="${closedPath(layerPts(() => Rw))}" fill="${w.sap}"/>`;

    // Kiefer: verblauter Splint
    if (w.blue && !mini) {
      for (let i = 0; i < 7; i++) {
        const a = rand() * TAU, wd = .05 + rand() * .08;
        const pts = [woodPt(Rw * w.heartR * 1.02, a - wd * .4), woodPt(Rw * 1.02, a - wd), woodPt(Rw * 1.02, a + wd), woodPt(Rw * w.heartR * 1.02, a + wd * .4)];
        s += `<path d="${closedPath(pts)}" fill="#5D6F84" opacity=".28"/>`;
      }
    }

    // Kern
    const Rh = Rw * w.heartR;
    const heartPts = ringPts(th => Rh * (1 + .025 * Math.sin(5 * th + 1)));
    s += `<path d="${closedPath(heartPts)}" fill="${w.heart}"/>`;
    // fakultativer Farbkern
    if (w.fak) {
      const ph = rand() * TAU;
      const blob = ringPts(th => Rw * .3 * (1 + .28 * Math.sin(3 * th + ph) + .14 * Math.sin(5 * th + ph * 1.7)));
      s += `<path d="${closedPath(blob)}" fill="${w.fak}" opacity=".42"/>`;
    }

    // Holzstrahlen (unter den Jahrringen)
    if (w.rays === 'broad' || w.rays === 'medium') {
      for (const a of rayAngles) {
        const r0 = Rw * (.05 + rand() * .35);
        const p0 = woodPt(r0, a), p1 = woodPt(Rw, a);
        s += `<line x1="${f1(p0[0])}" y1="${f1(p0[1])}" x2="${f1(p1[0])}" y2="${f1(p1[1])}" stroke="${w.rayCol}" stroke-width="${mini ? w.rayW * .9 : w.rayW}" opacity="${w.rays === 'broad' ? .85 : .7}" stroke-linecap="round"/>`;
      }
    }
    if (!mini) {
      const fine = w.rays === 'none' ? 50 : 90;
      let d = '';
      for (let i = 0; i < fine; i++) {
        const a = i / fine * TAU + rand() * .03; const p0 = woodPt(Rw * (.1 + rand() * .3), a), p1 = woodPt(Rw, a);
        d += `M${f1(p0[0])},${f1(p0[1])}L${f1(p1[0])},${f1(p1[1])}`;
      }
      s += `<path d="${d}" stroke="#5a4028" stroke-width=".3" opacity="${w.rays === 'none' ? .1 : .17}"/>`;
    }

    // Spätholz (Jahrringe)
    const lw = (w.conifer ? 1.7 : 1.15) * w.lateW;
    s += `<g class="mb">`;
    for (let i = 0; i < n; i++) {
      const fn = ringFn(i);
      if (w.conifer && !w.sharpLate) {
        s += `<path d="${closedPath(ringPts(th => fn(th) - lw * 1.2))}" fill="none" stroke="${w.late}" stroke-width="${f1(lw * 1.6)}" opacity=".28"/>`;
      }
      s += `<path d="${closedPath(ringPts(th => fn(th) - lw / 2))}" fill="none" stroke="${w.late}" stroke-width="${f1(lw)}" opacity="${w.conifer ? .75 : .6}"/>`;
    }
    s += `</g>`;
    if (w.lightHeart) s += `<path d="${closedPath(heartPts)}" fill="none" stroke="#3b2a18" stroke-opacity=".28" stroke-width=".7" stroke-dasharray="2 2.2"/>`;

    // Poren / Harzkanäle / Markflecken
    if (!mini) s += discPores(sp, { n, ringR, ringFn, Rw, Rh, woodPt, rand });

    // Mark
    const pc = woodPt(0, 0);
    s += `<circle cx="${f1(pc[0])}" cy="${f1(pc[1])}" r="1.8" fill="${darken(w.heart, .45)}"/>`;
    s += `<path d="${closedPath(layerPts(() => Rw))}" fill="url(#${id}sheen)"/>`;
    s += `</g>`; // Holz-clip
    s += `</g>`; // Schatten

    if (mini) return `<svg viewBox="0 0 220 220" class="disc-mini" aria-hidden="true">${s}</svg>`;

    /* --- Lupe --- */
    const sampleHeart = !w.lightHeart && w.heartR > .5;
    const rs = sampleHeart ? Rh * .82 : (Rh + Rw) / 2 + (w.lightHeart ? 0 : 0);
    const ths = -.6;
    const sp0 = woodPt(rs, ths);
    const L = { x: 291, y: 60, r: 44 };
    const dx = L.x - sp0[0], dy = L.y - sp0[1], dl = Math.hypot(dx, dy), nx = -dy / dl, ny = dx / dl;
    const sr = 7.5;
    s += `<g class="lens-link">
      <path d="M${f1(sp0[0] + nx * sr)},${f1(sp0[1] + ny * sr)}L${f1(L.x + nx * L.r)},${f1(L.y + ny * L.r)}M${f1(sp0[0] - nx * sr)},${f1(sp0[1] - ny * sr)}L${f1(L.x - nx * L.r)},${f1(L.y - ny * L.r)}" stroke="#fff" stroke-width="2.6" opacity=".9"/>
      <path d="M${f1(sp0[0] + nx * sr)},${f1(sp0[1] + ny * sr)}L${f1(L.x + nx * L.r)},${f1(L.y + ny * L.r)}M${f1(sp0[0] - nx * sr)},${f1(sp0[1] - ny * sr)}L${f1(L.x - nx * L.r)},${f1(L.y - ny * L.r)}" class="lk" stroke-width=".8"/>
      <circle cx="${f1(sp0[0])}" cy="${f1(sp0[1])}" r="${sr}" fill="none" stroke="#fff" stroke-width="2.4"/>
      <circle cx="${f1(sp0[0])}" cy="${f1(sp0[1])}" r="${sr}" fill="none" class="lk" stroke-width=".8"/>
    </g>`;
    s += lens(sp, L, sampleHeart);

    /* --- Beschriftung --- */
    const thL = .44;
    const labels = [
      { t: 'Kernholz', d: 'leitet kein Wasser', r: Rh * .55 },
      { t: 'Splintholz', d: 'leitet Wasser', r: (Rh + Rw) / 2 },
      { t: 'Kambium', d: 'Zellteilung', r: Rk },
      { t: 'Bast', d: 'leitet Zucker', r: (Rb0 + Rbi) / 2 },
      { t: 'Borke', d: 'Schutzschicht', r: Rb0 + (R - Rb0) * .55 }
    ];
    const lx = 247;
    labels.forEach((lb, i) => {
      const th = thL + i * .028;
      const p = lb.t.startsWith('K') && lb.t !== 'Kambium' || lb.t === 'Splintholz' ? woodPt(lb.r, th) : [cx + lb.r * wob(lb.r, th) * Math.cos(th), cy + lb.r * wob(lb.r, th) * Math.sin(th)];
      const ly = 128 + i * 22.5;
      s += `<path d="M${f1(p[0])},${f1(p[1])}L${lx - 6},${f1(ly - 3.5)}" stroke="#fff" stroke-width="2.4" opacity=".85" fill="none"/>`;
      s += `<path d="M${f1(p[0])},${f1(p[1])}L${lx - 6},${f1(ly - 3.5)}" class="lk" stroke-width=".8" fill="none"/>`;
      s += `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="1.9" class="ldot"/>`;
      s += `<text x="${lx}" y="${f1(ly)}" class="lbl">${lb.t}</text>`;
      s += `<text x="${lx}" y="${f1(ly + 10)}" class="lbl-sub">${lb.d}</text>`;
    });

    return `<svg viewBox="0 0 340 240" class="disc-svg" role="img" aria-label="Stammquerschnitt mit Kernholz, Splintholz, Kambium, Bast und Borke">${s}</svg>`;
  }

  function borkeFn(b, R, Rb0, rand) {
    const T = R - Rb0;
    if (b.style === 'fissured') {
      const notches = [];
      for (let i = 0; i < b.notches; i++) notches.push({ a: i / b.notches * TAU + (rand() - .5) * (TAU / b.notches) * .8, w: .035 + rand() * .045, d: (.55 + rand() * .45) * b.depth });
      const ph = rand() * TAU;
      return th => {
        let v = 0;
        for (const nt of notches) { const d = Math.abs(angDiff(th, nt.a)); if (d < nt.w) v = Math.max(v, (1 - d / nt.w) ** 1.1 * nt.d); }
        return R - T * v - T * .06 * (1 + Math.sin(23 * th + ph));
      };
    }
    if (b.style === 'scaly') {
      const m = b.scales || 20, ph = rand() * TAU;
      return th => R - T * .38 * (1 - Math.abs(Math.sin(m * th / 2 + ph))) ** 1.4 - T * .05 * Math.sin(7 * th);
    }
    if (b.style === 'plates') {
      const k = 15, plates = [];
      for (let i = 0; i < k; i++) plates.push({ a: i / k * TAU + (rand() - .5) * .18, h: rand() });
      plates.sort((p, q) => p.a - q.a);
      return th => {
        let best = 9, hh = 0;
        for (let i = 0; i < k; i++) { const d = Math.abs(angDiff(th, plates[i].a)); if (d < best) { best = d; } }
        // Plattenhöhe: Platte zwischen zwei Grenzen
        let idx = 0; let t = ((th % TAU) + TAU) % TAU;
        for (let i = 0; i < k; i++) { const a = ((plates[i].a % TAU) + TAU) % TAU; if (a <= t) idx = i; }
        hh = plates[idx].h;
        const top = R - T * (.06 + .22 * hh);
        const gap = .022;
        if (best < gap) return Rb0 + T * .18 + (top - Rb0 - T * .18) * (best / gap) ** 2;
        return top;
      };
    }
    if (b.style === 'fluted') return th => R;
    if (b.bumps) return th => R - T * .12 + T * .22 * Math.max(0, Math.sin(34 * th)) ** 10;
    return th => R - T * .04 * Math.sin(17 * th);
  }

  function discPores(sp, ctx) {
    const w = sp.wood, { n, ringR, ringFn, Rw, woodPt, rand } = ctx;
    let s = '';
    const dot = (p, r, fill, op) => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="${fill}"${op != null ? ` opacity="${op}"` : ''}/>`;
    const ring = ['esche', 'eiche', 'robinie'].includes(w.pores);
    if (ring) {
      let early = '';
      for (let i = 0; i < n - 1; i++) {
        const fn = ringFn(i), next = ringFn(i + 1);
        const rows = w.pores === 'robinie' ? [1.1] : [1.1, 2.5];
        rows.forEach((off, k) => {
          const r0 = ringR[i] + off;
          const cnt = Math.floor(TAU * r0 / 2.5);
          for (let j = 0; j < cnt; j++) {
            if (k === 1 && rand() < .45) continue;
            const th = j / cnt * TAU + rand() * .02;
            const p = woodPt(fn(th) + off, th);
            early += `M${f1(p[0] + .85)},${f1(p[1])}a.85,.85 0 1 0 -1.7,0a.85,.85 0 1 0 1.7,0`;
          }
        });
        const r1 = ringR[i] + 4, r2 = ringR[i + 1] - .8;
        if (r2 <= r1) continue;
        if (w.pores === 'esche') {
          const cnt = Math.floor((r2 * r2 - r1 * r1) * Math.PI * .045);
          for (let j = 0; j < cnt; j++) { const th = rand() * TAU; const r = r1 + rand() * (r2 - r1); s += dot(woodPt(r, th), .5, '#FFF7DF', .85); }
        } else if (w.pores === 'robinie') {
          const cnt = Math.floor(TAU * r2 / 7);
          for (let j = 0; j < cnt; j++) {
            const th = rand() * TAU, r = r1 + rand() * (r2 - r1);
            for (let q = 0; q < 2 + (rand() * 3 | 0); q++) s += dot(woodPt(r + (rand() - .5) * 1.4, th + (rand() - .5) * .9 / r * 3), .55, '#FFFFFF', .95);
          }
        } else {
          const cnt = Math.floor(TAU * r2 / 6.5);
          for (let j = 0; j < cnt; j++) {
            let th = rand() * TAU; const steps = 4; const fork = rand() < .5;
            for (let q = 0; q <= steps; q++) {
              const r = r1 + (r2 - r1) * q / steps;
              const o = fork && q > 1 ? (q - 1) * .9 / r : 0;
              s += dot(woodPt(r, th + o), .38, '#4B3824', .55);
              if (o) s += dot(woodPt(r, th - o), .38, '#4B3824', .55);
            }
          }
        }
      }
      s += `<path d="${early}" fill="${w.pores === 'robinie' ? '#5c5a2e' : '#3E2F20'}" opacity="${w.pores === 'robinie' ? .5 : .6}"/>`;
    }
    if (w.pores === 'diffuse' || w.pores === 'birke') {
      const dens = w.pores === 'birke' ? .05 : .034;
      const cnt = Math.floor(Math.PI * Rw * Rw * dens);
      const r = w.pores === 'birke' ? .3 : (w.poreR || .8) * .48;
      let d = '';
      for (let j = 0; j < cnt; j++) { const th = rand() * TAU, rr = Math.sqrt(rand()) * Rw; const p = woodPt(rr, th); d += `M${f1(p[0] + r)},${f1(p[1])}a${r},${r} 0 1 0 ${-2 * r},0a${r},${r} 0 1 0 ${2 * r},0`; }
      s += `<path d="${d}" fill="#3E2F20" opacity="${w.pores === 'birke' ? .28 : .3}"/>`;
    }
    if (w.conifer && w.resin) {
      for (let i = 1; i < n; i++) {
        const cnt = Math.round(TAU * ringR[i] / 70 * w.resin * .9);
        for (let j = 0; j < cnt; j++) { const th = rand() * TAU; const p = woodPt(ringR[i] - 1.3, th); s += dot(p, 1.05, '#F6E7B8', .9) + dot(p, .55, '#7A4C1E', .9); }
      }
    }
    if (w.flecks) {
      for (let j = 0; j < w.flecks; j++) {
        const th = rand() * TAU, r = Rw * (.3 + rand() * .6), l = 6 / r;
        const a = woodPt(r, th), b2 = woodPt(r, th + l), m = woodPt(r + 1.4, th + l / 2);
        s += `<path d="M${f1(a[0])},${f1(a[1])}Q${f1(m[0])},${f1(m[1])} ${f1(b2[0])},${f1(b2[1])}" stroke="#6E3F20" stroke-width="1.5" fill="none" stroke-linecap="round" opacity=".75"/>`;
      }
    }
    return s;
  }

  /* ---------- Lupe (Vergrößerung des Querschnitts) ---------- */
  function lens(sp, L, sampleHeart) {
    const w = sp.wood;
    const rand = rng(hashSeed(sp.id + 'lens'));
    const id = nid('l');
    const base = sampleHeart ? w.heart : w.sap;
    const W = 30, bounds = [-62, -32, -2, 28, 58];
    const waveA = sp.id === 'hainbuche' ? 4.5 : (w.wavy ? 1.6 : 0);
    const ph = rand() * TAU;

    // Holzstrahlen-Positionen (y)
    let rays = [];
    if (sp.id === 'stieleiche') rays = [{ y: -19, w: 5 }, { y: 19, w: 6.5 }];
    else if (sp.id === 'rotbuche') rays = [-28, -14, 1, 15, 29].map(y => ({ y, w: 2.3 }));
    else if (sp.id === 'schwarzerle') rays = [{ y: 5, w: 5.5 }];
    else if (sp.id === 'bergahorn') rays = [-30, -21, -12, -3, 6, 15, 24, 33].map(y => ({ y, w: 1.1 }));
    const dipL = w.dip ? (sp.id === 'schwarzerle' ? 5 : 2.6) : 0;
    const edge = y => {
      let x = waveA * Math.sin(y * .085 + ph);
      for (const r of rays) if (r.w > 2) x -= dipL * Math.exp(-(((y - r.y) / (r.w * .9)) ** 2));
      return x;
    };
    const band = (x0, x1) => { const a = []; for (let y = -50; y <= 50; y += 2) a.push([x0 + edge(y), y]); for (let y = 50; y >= -50; y -= 2) a.push([x1 + edge(y), y]); return closedPath(a); };
    const bline = x0 => { const a = []; for (let y = -50; y <= 50; y += 2) a.push([x0 + edge(y), y]); return openPath(a); };

    let s = `<defs><clipPath id="${id}c"><circle cx="0" cy="0" r="${L.r}"/></clipPath>
      <filter id="${id}sh" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#1b140c" flood-opacity=".22"/></filter>`;
    if (w.conifer) {
      s += `<pattern id="${id}tr" width="2.6" height="2.2" patternUnits="userSpaceOnUse"><rect x=".15" y=".15" width="2.3" height="1.9" rx=".5" fill="none" stroke="#6b4a26" stroke-opacity=".2" stroke-width=".3"/></pattern>`;
      const st = w.sharpLate ? [[0, 0], [.52, 0], [.7, .95], [1, 1]] : [[0, 0], [.3, .18], [.75, .55], [1, .9]];
      s += `<linearGradient id="${id}lg" x1="0" x2="1" y1="0" y2="0">${st.map(([o, a]) => `<stop offset="${o}" stop-color="${w.late}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
    }
    s += `</defs>`;
    s += `<g transform="translate(${L.x},${L.y})"><g filter="url(#${id}sh)"><circle r="${L.r}" fill="${base}"/></g><g clip-path="url(#${id}c)">`;
    s += `<rect x="-50" y="-50" width="100" height="100" fill="${base}"/>`;

    // Holzstrahlen fein
    {
      const step = w.rays === 'none' ? 6 : 4.5;
      let d = ''; for (let y = -48; y <= 48; y += step) { const yy = y + (rand() - .5) * 1.5; d += `M-50,${f1(yy)}L50,${f1(yy)}`; }
      s += `<path d="${d}" stroke="#5a4028" stroke-width=".45" opacity="${w.rays === 'none' ? .1 : .2}"/>`;
    }

    // Spätholz-Bänder
    for (let k = 0; k < bounds.length - 1; k++) {
      const x0 = bounds[k], x1 = bounds[k + 1];
      if (w.conifer) {
        s += `<path d="${band(x0, x1)}" fill="url(#${id}lg)" class="mb"/>`;
      } else {
        const lw = Math.min(10, 6 * w.lateW);
        s += `<path d="${band(x1 - lw, x1)}" fill="${w.late}" opacity=".32" class="mb"/>`;
      }
    }
    if (w.conifer) s += `<rect x="-50" y="-50" width="100" height="100" fill="url(#${id}tr)"/>`;
    // Jahrringgrenzen
    for (let k = 1; k < bounds.length - 1; k++) s += `<path d="${bline(bounds[k])}" stroke="${darken(w.late, .25)}" stroke-width="${sp.id === 'hainbuche' ? .5 : .8}" fill="none" opacity="${sp.id === 'hainbuche' ? .35 : .7}"/>`;

    // breite Holzstrahlen
    for (const r of rays) {
      s += `<rect x="-50" y="${f1(r.y - r.w / 2)}" width="100" height="${r.w}" fill="${w.rayCol}" opacity="${sp.id === 'bergahorn' ? .95 : .85}"/>`;
      if (sp.id === 'bergahorn') s += `<rect x="-50" y="${f1(r.y - r.w / 2)}" width="100" height="${f1(r.w * .4)}" fill="#fff" opacity=".7"/>`;
    }

    // Poren
    const pore = (x, y, r, fill = '#3A2C1E', op = .85) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${fill}" opacity="${op}"/>`;
    const onRay = y => rays.some(r => Math.abs(y - r.y) < r.w / 2 + 1);
    if (['esche', 'eiche', 'robinie'].includes(w.pores)) {
      for (let k = 0; k < bounds.length - 1; k++) {
        const x0 = bounds[k];
        const rows = w.pores === 'robinie' ? [[4, 2.7]] : [[4.2, 3.4], [11, 2.9]];
        for (const [dx, pr] of rows) {
          for (let y = -48; y <= 48; y += pr * 2.5) {
            const yy = y + (rand() - .5) * 2.5;
            if (onRay(yy)) continue;
            if (dx > 6 && rand() < .35) continue;
            const x = x0 + dx + edge(yy) + (rand() - .5) * 1.4, r = pr * (.8 + rand() * .3);
            if (w.pores === 'robinie') s += `<circle cx="${f1(x)}" cy="${f1(yy)}" r="${f1(r)}" fill="#E9E1AE" stroke="#6E6730" stroke-width=".6"/>`;
            else s += pore(x, yy, r) + `<circle cx="${f1(x - r * .3)}" cy="${f1(yy - r * .3)}" r="${f1(r * .35)}" fill="#fff" opacity=".12"/>`;
          }
        }
        const lx0 = x0 + (w.pores === 'robinie' ? 9 : 16), lx1 = bounds[k + 1] - 2;
        if (w.pores === 'esche') {
          for (let j = 0; j < 14; j++) { const y = -46 + rand() * 92; if (onRay(y)) continue; s += `<circle cx="${f1(lx0 + rand() * (lx1 - lx0) + edge(y))}" cy="${f1(y)}" r="1" fill="#FFF8E4" stroke="#3a2c1e" stroke-opacity=".35" stroke-width=".35"/>`; }
        } else if (w.pores === 'robinie') {
          for (let j = 0; j < 6; j++) {
            const cy0 = -44 + rand() * 88, cx0 = lx0 + rand() * (lx1 - lx0);
            for (let q = 0; q < 3 + (rand() * 3 | 0); q++) s += `<circle cx="${f1(cx0 + (rand() - .5) * 5 + edge(cy0))}" cy="${f1(cy0 + (rand() - .5) * 5)}" r="1.25" fill="#fff" stroke="#6e6730" stroke-opacity=".5" stroke-width=".4"/>`;
          }
        } else {
          for (let j = 0; j < 4; j++) {
            let y = -40 + j * 24 + (rand() - .5) * 8; if (onRay(y)) y += 7;
            const len = lx1 - lx0, split = .45 + rand() * .2;
            for (let t = 0; t <= 1.001; t += .09) {
              const x = lx0 + len * t + edge(y);
              if (t < split) s += pore(x, y + Math.sin(t * 9) * .8, .95, '#3A2C1E', .75);
              else { const o = (t - split) * 11; s += pore(x, y - o, .9, '#3A2C1E', .75) + pore(x, y + o, .9, '#3A2C1E', .75); }
            }
          }
        }
      }
    }
    if (w.pores === 'diffuse' || w.pores === 'birke') {
      const birke = w.pores === 'birke';
      const cnt = birke ? 120 : (sp.id === 'schwarzpappel' || sp.id === 'salweide' ? 70 : 85);
      const r = birke ? .75 : (w.poreR || .8) * 1.45;
      for (let j = 0; j < cnt; j++) {
        const x = -48 + rand() * 96, y = -48 + rand() * 96;
        if (onRay(y)) continue;
        s += pore(x, y, r * (.8 + rand() * .4), '#3A2C1E', birke ? .6 : .72);
        if (!birke && rand() < .3) s += pore(x + r * 2.1, y + (rand() - .5), r * .85, '#3A2C1E', .7);
      }
    }
    if (w.conifer && w.resin) {
      const per = Math.max(1, Math.round(w.resin));
      for (let k = 1; k < bounds.length; k++) {
        for (let j = 0; j < per; j++) {
          if (k > 3 && j > 0) break;
          const y = -42 + rand() * 84, x = bounds[k] - 3.5 - rand() * 2 + edge(y);
          s += `<circle cx="${f1(x)}" cy="${f1(y)}" r="2.2" fill="#F6E5B0" stroke="#7A4A1A" stroke-width=".9"/><circle cx="${f1(x)}" cy="${f1(y)}" r=".8" fill="#9A6A2A"/>`;
        }
      }
    }
    if (w.flecks) {
      const y = -10 + rand() * 20, x = bounds[2] + 10;
      s += `<path d="M${x - 9},${f1(y + 4)}Q${x},${f1(y - 6)} ${x + 9},${f1(y + 4)}" stroke="#6E3F20" stroke-width="3.2" fill="none" stroke-linecap="round" opacity=".8"/>`;
    }
    s += `</g>`;
    s += `<circle r="${L.r}" fill="none" stroke="#fff" stroke-width="3.5"/><circle r="${L.r + 1.9}" fill="none" class="lk" stroke-width=".7"/>`;
    s += `<g transform="translate(0,${L.r - 1})"><rect x="-17" y="-7" width="34" height="14" rx="7" class="chip-bg"/><text x="0" y="3.2" text-anchor="middle" class="chip-t">Lupe</text></g>`;
    s += `</g>`;
    return s;
  }

  /* =====================================================================
     BLÄTTER & NADELN
     ===================================================================== */
  function leafOutline(o) {
    const L = o.len, W = o.wid, [p, q] = o.prof;
    const tm = p / (p + q), fmax = tm ** p * (1 - tm) ** q;
    const N = 240;
    const fade = t => smooth(.04, .18, t) * (1 - smooth(.9, 1, t));
    const saw = u => (u < .75 ? u / .75 : (1 - u) / .25);
    const m = (t, ph) => {
      const d = o.depth || 0, K = o.teeth || 1, fd = fade(t);
      const tt = t + ph;
      switch (o.margin) {
        case 'serrate': return 1 - d * fd * (1 - saw((tt * K) % 1));
        case 'double': return 1 - fd * (d * (1 - saw((tt * K) % 1)) + .38 * d * (1 - saw((tt * K * 3) % 1)));
        case 'wavy': return 1 - d * fd * (.5 - .5 * Math.cos(TAU * K * tt));
        case 'crenate': return 1 - d * fd * (1 - Math.abs(Math.sin(Math.PI * K * tt)));
        default: return 1;
      }
    };
    const extra = o.extra || (() => 0);
    const hw = (t, side) => {
      let f = (t ** p * (1 - t) ** q) / fmax;
      if (o.lobes) {
        const k = o.lobes.k, t0 = o.lobes.t0 + (side > 0 ? o.lobes.shift : 0);
        const sv = (1 + Math.cos(TAU * k * (t - t0))) / 2;
        f *= 1 - o.lobes.D * smooth(.06, .2, t) * (1 - smooth(.86, .98, t)) * (1 - sv) ** 5;
      }
      f += extra(t);
      return W * f * m(t, side > 0 ? .013 : 0) * (side > 0 ? .96 : 1);
    };
    const bend = t => (o.bend || 0) * smooth(.72, 1, t) ** 2;
    const tEnd = o.notch ? .985 : 1;
    const up = [], lo = [];
    for (let i = 0; i <= N; i++) { const t = i / N * tEnd; up.push([t * L, bend(t) - hw(t, -1)]); lo.push([t * L, bend(t) + hw(t, 1)]); }
    const pts = up.slice();
    if (o.notch) pts.push([L * .93, bend(1)]);
    for (let i = lo.length - 1; i >= 0; i--) pts.push(lo[i]);
    return { pts, hw, bend, L };
  }

  function simpleLeaf(o, tf, cls = '') {
    const id = nid('lf');
    const { pts, hw, bend, L } = leafOutline(o);
    const col = o.col;
    let s = `<defs><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${darken(col, .08)}"/><stop offset="1" stop-color="${lighten(col, .16)}"/></linearGradient></defs>`;
    s += `<g transform="${tf}" class="${cls}">`;
    // Stiel
    if (o.pet) {
      s += `<path d="M${-o.pet},${f1(o.pet * .12)}Q${-o.pet * .5},${f1(o.pet * .1)} 1,0" stroke="${o.petCol || darken(col, .3)}" stroke-width="${o.flatPet ? 2.8 : 1.8}" fill="none" stroke-linecap="round"/>`;
      if (o.flatPet) s += `<path d="M${-o.pet},${f1(o.pet * .12)}Q${-o.pet * .5},${f1(o.pet * .1)} 1,0" stroke="${lighten(col, .35)}" stroke-width=".8" fill="none"/>`;
    }
    s += `<path d="${closedPath(pts)}" fill="url(#${id}g)" stroke="${darken(col, .3)}" stroke-width=".8" stroke-linejoin="round"/>`;
    // obere Blatthälfte leicht abgedunkelt (Mittelrippe als Falz)
    const half = pts.filter(p => true).slice(0, Math.floor(pts.length / 2));
    const upper = []; for (let i = 0; i <= 120; i++) { const t = i / 120 * (o.notch ? .985 : 1); upper.push([t * L, bend(t) - hw(t, -1)]); }
    for (let i = 120; i >= 0; i--) { const t = i / 120; upper.push([t * L, bend(t)]); }
    s += `<path d="${closedPath(upper)}" fill="#000" opacity="${o.under ? .03 : .07}"/>`;
    // Adern
    const vc = o.veinCol || lighten(col, .42);
    let d = `M0,0`;
    for (let i = 1; i <= 24; i++) { const t = i / 24 * .96; d += `L${f1(t * L)},${f1(bend(t))}`; }
    s += `<path d="${d}" stroke="${vc}" stroke-width="${o.under ? 1.6 : 1.2}" fill="none" opacity=".9"/>`;
    const nv = o.veins || 6;
    let lv = '';
    for (let side of [-1, 1]) {
      for (let i = 0; i < nv; i++) {
        const t0 = .07 + (i + .3) * (.8 / nv) + (side > 0 ? .02 : 0);
        const te = Math.min(.97, t0 + (o.veinRun || .13));
        const ye = side * hw(te, side) * .86 + bend(te);
        lv += `M${f1(t0 * L)},${f1(bend(t0))}Q${f1(t0 * L + .06 * L)},${f1(bend(t0) + side * hw(t0, side) * .35)} ${f1(te * L)},${f1(ye)}`;
      }
    }
    s += `<path d="${lv}" stroke="${vc}" stroke-width="${o.under ? 1.1 : .75}" fill="none" opacity="${o.under ? .95 : .7}"/>`;
    if (o.net) {
      const r = rng(hashSeed('net' + col)); let nd = '';
      for (let i = 0; i < 40; i++) { const t = .12 + r() * .78, side = r() < .5 ? -1 : 1; const y = side * hw(t, side) * (.2 + r() * .6) + bend(t); nd += `M${f1(t * L)},${f1(y)}l${f1(4 + r() * 4)},${f1((r() - .5) * 6)}`; }
      s += `<path d="${nd}" stroke="${vc}" stroke-width=".5" opacity=".6" fill="none"/>`;
    }
    if (o.hair) {
      let hd = '';
      for (let i = 6; i < pts.length - 6; i += 5) { const [x, y] = pts[i]; const dir = y < 0 ? -1 : 1; hd += `M${f1(x)},${f1(y)}l${f1(.4)},${f1(dir * .9)}`; }
      s += `<path d="${hd}" stroke="${lighten(col, .55)}" stroke-width=".5" opacity=".9"/>`;
    }
    s += `</g>`;
    return s;
  }

  function leafSVG(sp) {
    const lf = sp.leaf;
    let s = '';
    switch (lf.kind) {
      case 'simple': {
        const tot = lf.len + lf.pet;
        const x0 = 170 - tot * .5 * Math.cos(.32) + lf.pet * Math.cos(.32), y0 = 85 + tot * .5 * Math.sin(.32) - lf.pet * Math.sin(.32);
        s += simpleLeaf(lf, `translate(${f1(x0)},${f1(y0)}) rotate(-18)`);
        break;
      }
      case 'eiche': s += simpleLeaf({ len: 128, wid: 40, prof: [1.25, .8], lobes: { k: 4.6, t0: .1, shift: .05, D: .58 }, veins: 0, pet: 5, col: '#4D7A35',
        extra: t => .34 * Math.exp(-(((t - .035) / .028) ** 2)) }, `translate(98,112) rotate(-20)`) + oakVeins(); break;
      case 'ahorn': s += mapleLeaf(); break;
      case 'esche': s += pinnate({ n: 4, len: 50, wid: 10.5, prof: [1.1, 1.5], margin: 'serrate', teeth: 13, depth: .14, veins: 7, col: '#4F8A3E', ang: 52, gap: 40, petl: 2, rach: '#6B8E46', bud: true }); break;
      case 'robinie': s += pinnate({ n: 6, len: 25, wid: 10.5, prof: [1, 1], margin: 'entire', veins: 4, col: '#5C9A47', ang: 74, gap: 28, petl: 4, rach: '#7FA05A', thorns: true }); break;
      case 'salweide':
        s += simpleLeaf({ len: 96, wid: 34, prof: [1.05, 1.05], margin: 'wavy', teeth: 7, depth: .05, veins: 8, pet: 12, col: '#A9B5A6', under: true, net: true, veinCol: '#EEF2EA', bend: 5 }, `translate(150,118) rotate(-6)`);
        s += simpleLeaf({ len: 100, wid: 35, prof: [1.05, 1.05], margin: 'wavy', teeth: 7, depth: .05, veins: 8, pet: 12, col: '#355F33', net: true, bend: -6 }, `translate(86,96) rotate(-30)`);
        break;
      case 'tanne': s += tanne(); break;
      case 'fichte': s += radialNeedles({ len: 23, w: 2, alpha: .9, col: '#2F5B34', step: .0075, tip: 'sharp', cushions: true }); break;
      case 'douglasie': s += radialNeedles({ len: 30, w: 2.3, alpha: 1.05, col: '#3F7449', step: .0095, tip: 'round', soft: true, bud: true }); break;
      case 'laerche': s += laerche(); break;
      case 'kiefer': s += kiefer(); break;
    }
    const SC = { simple: 1.38, eiche: 1.22, ahorn: 1.3, esche: 1.18, robinie: 1.2, salweide: 1.12, tanne: 1.04, fichte: 1.08, douglasie: 1.06, laerche: 1.06, kiefer: 1.08 }[lf.kind] || 1;
    return `<svg viewBox="0 0 340 170" class="leaf-svg" role="img" aria-label="${sp.group === 'nadel' ? 'Nadeln am Zweig' : 'Blatt'}"><g transform="translate(170,85) scale(${SC}) translate(-170,-85)">${s}</g></svg>`;
  }

  function oakVeins() { return ''; }

  function mapleLeaf() {
    const A = 64, r0 = A * .2;
    const lobes = [[-90, 1, .3], [-33, .9, .29], [-147, .9, .29], [24, .6, .25], [156, .6, .25]].map(([a, l, w]) => ({ a: a * Math.PI / 180, L: A * l, W: A * w }));
    const hl = (lb, u) => { // halbe Lappenbreite entlang der Lappenachse
      const t = u / lb.L; if (t < 0 || t > 1) return -1;
      const base = (t ** .5 * (1 - t) ** .9) / (.357 ** .5 * .643 ** .9);
      const K = 6, uu = (t * K) % 1, saw = uu < .7 ? uu / .7 : (1 - uu) / .3;
      return lb.W * base * (1 - .2 * smooth(.25, .4, t) * (1 - saw));
    };
    const pts = [];
    for (let i = 0; i < 720; i++) {
      const phi = i / 720 * TAU - Math.PI;
      let best = r0 * (1 - .35 * Math.exp(-(((angDiff(phi, Math.PI / 2)) / .35) ** 2)));
      for (const lb of lobes) {
        const del = angDiff(phi, lb.a); if (Math.abs(del) > 1.2) continue;
        for (let rho = lb.L * 1.02; rho > best; rho -= .6) {
          const u = rho * Math.cos(del), v = Math.abs(rho * Math.sin(del)), h = hl(lb, u);
          if (h >= 0 && v <= h) { best = rho; break; }
        }
      }
      pts.push([best * Math.cos(phi), best * Math.sin(phi)]);
    }
    const id = nid('mp'), col = '#4E8A3A';
    let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${darken(col, .08)}"/><stop offset="1" stop-color="${lighten(col, .18)}"/></linearGradient></defs>`;
    s += `<g transform="translate(170,92) rotate(-10)">`;
    s += `<path d="M0,${r0 * .5}C4,28 -2,46 5,58" stroke="#B8573E" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    s += `<path d="${closedPath(pts)}" fill="url(#${id})" stroke="${darken(col, .3)}" stroke-width=".8" stroke-linejoin="round"/>`;
    let d = '';
    for (const lb of lobes) {
      d += `M0,${f1(r0 * .3)}L${f1(Math.cos(lb.a) * lb.L * .93)},${f1(Math.sin(lb.a) * lb.L * .93)}`;
      for (const k of [.35, .55, .75]) {
        const px = Math.cos(lb.a) * lb.L * k, py = Math.sin(lb.a) * lb.L * k;
        for (const sd of [-1, 1]) { const a2 = lb.a + sd * .7; d += `M${f1(px)},${f1(py)}l${f1(Math.cos(a2) * lb.W * .55)},${f1(Math.sin(a2) * lb.W * .55)}`; }
      }
    }
    s += `<path d="${d}" stroke="${lighten(col, .45)}" stroke-width=".8" fill="none" opacity=".8"/>`;
    s += `</g>`;
    return s;
  }

  function pinnate(o) {
    const rachLen = o.n * o.gap + 30;
    const x0 = 170 - (rachLen + o.len) / 2 + 10, y0 = 98;
    let s = `<g transform="translate(${f1(x0)},${y0}) rotate(-8)">`;
    s += `<path d="M-14,1Q${rachLen / 2},-3 ${rachLen},0" stroke="${o.rach}" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    if (o.bud) {
      s += `<path d="M-30,10L-12,2" stroke="#7D7468" stroke-width="5" stroke-linecap="round"/>`;
      s += `<ellipse cx="-9" cy="-1" rx="5" ry="4" fill="#1E1B18"/><ellipse cx="-10" cy="-2.5" rx="1.8" ry="1.2" fill="#fff" opacity=".18"/>`;
      s += `<ellipse cx="-17" cy="10" rx="3.2" ry="2.6" fill="#1E1B18"/>`;
    }
    if (o.thorns) {
      s += `<path d="M-12,1l-3,-11l6,9z" fill="#6B3A2A"/><path d="M-12,1l-3,11l6,-9z" fill="#6B3A2A"/>`;
      s += `<path d="M-26,1L-12,1" stroke="#8a7a66" stroke-width="3" stroke-linecap="round"/>`;
    }
    const leaflet = { len: o.len, wid: o.wid, prof: o.prof, margin: o.margin, teeth: o.teeth, depth: o.depth, veins: o.veins, pet: o.petl, col: o.col, veinRun: .16 };
    for (let i = 0; i < o.n; i++) {
      const x = 22 + i * o.gap, sc = .88 + .12 * (i / o.n);
      for (const sd of [-1, 1]) {
        s += simpleLeaf({ ...leaflet, len: o.len * sc, wid: o.wid * sc, col: sd < 0 ? o.col : darken(o.col, .06) }, `translate(${f1(x + o.petl * .3)},${sd * .5}) rotate(${sd * o.ang})`);
      }
    }
    s += simpleLeaf({ ...leaflet, len: o.len * 1.05 }, `translate(${f1(rachLen + o.petl)},0) rotate(0)`);
    s += `</g>`;
    return s;
  }

  function twigPath(x0, y0, x1, y1, sag) {
    return s => [x0 + (x1 - x0) * s, y0 + (y1 - y0) * s - sag * Math.sin(Math.PI * s)];
  }
  function twigDraw(P, wd, col) {
    const a = []; for (let i = 0; i <= 40; i++) a.push(P(i / 40));
    return `<path d="${openPath(a)}" stroke="${col}" stroke-width="${wd}" fill="none" stroke-linecap="round"/><path d="${openPath(a)}" stroke="#fff" stroke-opacity=".18" stroke-width="${wd * .3}" fill="none" stroke-linecap="round" transform="translate(0,${-wd * .2})"/>`;
  }

  function needle(x, y, ang, len, w, col, tip) {
    const c = Math.cos(ang), sn = Math.sin(ang);
    const P = (u, v) => [x + u * c - v * sn, y + u * sn + v * c];
    let pts;
    if (tip === 'notch') pts = [P(0, -w / 2), P(len - 2, -w / 2), P(len, -w * .25), P(len - 1.4, 0), P(len, w * .25), P(len - 2, w / 2), P(0, w / 2)];
    else if (tip === 'sharp') pts = [P(0, -w / 2), P(len * .78, -w / 2), P(len, 0), P(len * .78, w / 2), P(0, w / 2)];
    else pts = [P(0, -w / 2), P(len - w * .6, -w / 2), P(len, 0), P(len - w * .6, w / 2), P(0, w / 2)];
    return `<path d="${closedPath(pts)}" fill="${col}"/>` + `<path d="M${f1(P(1, 0)[0])},${f1(P(1, 0)[1])}L${f1(P(len - 2, 0)[0])},${f1(P(len - 2, 0)[1])}" stroke="#fff" stroke-opacity=".16" stroke-width=".5"/>`;
  }

  function tanne() {
    const P = twigPath(22, 104, 238, 74, 14);
    const r = rng(hashSeed('tanne'));
    let back = '', front = '';
    for (let s = .02; s < .98; s += .021) {
      const [x, y] = P(s), [x2, y2] = P(Math.min(1, s + .01));
      const ta = Math.atan2(y2 - y, x2 - x);
      const len = 26 - 8 * s + (r() - .5) * 3;
      back += needle(x, y, ta - 1.28 + (r() - .5) * .1, len, 2.7, '#2C5536', 'notch');
      front += needle(x, y, ta + 1.28 + (r() - .5) * .1, len, 2.7, '#3A6B44', 'notch');
    }
    let s = back + twigDraw(P, 3, '#8C7358') + front;
    // Detail: Nadelunterseite mit zwei weißen Streifen
    s += `<g transform="translate(296,26) rotate(8)">
      <rect x="-16" y="-8" width="40" height="140" rx="14" class="inset-bg"/>
      <path d="M-5,0L5,0L5,104Q5,110 1.6,112L0,108.5L-1.6,112Q-5,110 -5,104Z" fill="#3B6A3C" stroke="#2A4F2C" stroke-width=".7"/>
      <rect x="-3.4" y="6" width="2.1" height="96" rx="1" fill="#F4F8F1" opacity=".92"/>
      <rect x="1.3" y="6" width="2.1" height="96" rx="1" fill="#F4F8F1" opacity=".92"/>
      <path d="M0,4L0,104" stroke="#4E7F4A" stroke-width=".9"/>
    </g>`;
    return s;
  }

  function radialNeedles(o) {
    const P = twigPath(26, 112, 292, 70, 12);
    const r = rng(hashSeed('rad' + o.col));
    const items = [];
    const sStart = o.cushions ? .12 : .02;
    for (let s = sStart; s < .97; s += o.step) {
      const [x, y] = P(s), [x2, y2] = P(Math.min(1, s + .01));
      const ta = Math.atan2(y2 - y, x2 - x);
      for (let k = 0; k < 2; k++) {
        const beta = r() * TAU;
        const fwd = Math.cos(o.alpha), rad = Math.sin(o.alpha);
        const px = fwd, py = rad * Math.cos(beta), depth = Math.sin(beta);
        const proj = Math.hypot(px, py);
        const ang = ta + Math.atan2(py, px) + (r() - .5) * (o.soft ? .3 : .12);
        const len = o.len * proj * (1 - .25 * s) * (.9 + r() * .2);
        items.push({ x, y, ang, len, depth });
      }
    }
    items.sort((a, b) => a.depth - b.depth);
    let back = '', front = '';
    for (const it of items) {
      const col = it.depth < 0 ? darken(o.col, .18) : lighten(o.col, .08 + it.depth * .1);
      const svg = needle(it.x, it.y, it.ang, it.len, o.w, col, o.tip);
      if (it.depth < 0) back += svg; else front += svg;
    }
    let s = back + twigDraw(P, 3.2, '#9A7656');
    if (o.cushions) {
      for (let q = .03; q < .12; q += .012) { const [x, y] = P(q); s += `<path d="M${f1(x - 1.5)},${f1(y - 1.4)}l1.5,-1.6l1.5,1.6" stroke="#6E5238" stroke-width=".9" fill="none"/><path d="M${f1(x)},${f1(y + 1.4)}l1.5,1.4" stroke="#6E5238" stroke-width=".9" fill="none"/>`; }
    }
    s += front;
    if (o.bud) { const [x, y] = P(1); s += `<path d="M${f1(x - 2)},${f1(y - 3)}Q${f1(x + 8)},${f1(y - 4)} ${f1(x + 15)},${f1(y - 3)}Q${f1(x + 8)},${f1(y + 2.5)} ${f1(x - 2)},${f1(y + 2)}Z" fill="#9B6A3E" stroke="#6E4627" stroke-width=".6"/>`; }
    return s;
  }

  function laerche() {
    const P = twigPath(20, 128, 312, 98, 10);
    const r = rng(hashSeed('laerche'));
    let s = twigDraw(P, 3.6, '#9A8268');
    const col = '#7DB86A';
    for (const sp of [.16, .4, .64]) {
      const [x, y] = P(sp);
      let fan = '';
      for (let i = 0; i < 34; i++) {
        const a = -Math.PI / 2 + (i / 33 - .5) * 2.7 + (r() - .5) * .12;
        const len = 24 + r() * 9;
        fan += needle(x, y - 4, a, len, 1.25, i % 3 ? col : darken(col, .12), 'round');
      }
      s += fan + `<circle cx="${f1(x)}" cy="${f1(y - 3)}" r="4.2" fill="#8A6E52" stroke="#6E5440" stroke-width=".6"/>`;
    }
    for (let q = .78; q < .99; q += .018) {
      const [x, y] = P(q), [x2, y2] = P(q + .01); const ta = Math.atan2(y2 - y, x2 - x);
      s += needle(x, y, ta - .9 - r() * .3, 14 + r() * 4, 1.2, col, 'round') + needle(x, y, ta + .9 + r() * .3, 14 + r() * 4, 1.2, darken(col, .1), 'round');
    }
    return s;
  }

  function kiefer() {
    const P = twigPath(18, 118, 300, 104, 6);
    const r = rng(hashSeed('kiefer'));
    let back = '', front = '';
    const col = '#4E7F72';
    const pair = (x, y, a, len, layer) => {
      let g = '';
      for (const off of [-.07, .07]) {
        const ang = a + off, tw = (r() - .5) * 8;
        const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len;
        const c1x = x + Math.cos(ang) * len * .35 - Math.sin(ang) * tw, c1y = y + Math.sin(ang) * len * .35 + Math.cos(ang) * tw;
        const c2x = x + Math.cos(ang) * len * .7 + Math.sin(ang) * tw, c2y = y + Math.sin(ang) * len * .7 - Math.cos(ang) * tw;
        const cc = layer ? lighten(col, .06) : darken(col, .15);
        g += `<path d="M${f1(x)},${f1(y)}C${f1(c1x)},${f1(c1y)} ${f1(c2x)},${f1(c2y)} ${f1(ex)},${f1(ey)}" stroke="${cc}" stroke-width="2.1" fill="none" stroke-linecap="round"/>`;
      }
      g += `<path d="M${f1(x)},${f1(y)}l${f1(Math.cos(a) * 5)},${f1(Math.sin(a) * 5)}" stroke="#8A6A4A" stroke-width="2.8" stroke-linecap="round"/>`;
      return g;
    };
    let i = 0;
    for (let s = .05; s < .96; s += .03, i++) {
      const [x, y] = P(s), [x2, y2] = P(s + .01); const ta = Math.atan2(y2 - y, x2 - x);
      const up = i % 2 === 0;
      const a = ta + (up ? -1 : 1) * (.62 + r() * .3);
      const len = 52 + r() * 12;
      if (up) front += pair(x, y, a, len, 1); else back += pair(x, y, a, len, 0);
    }
    return back + twigDraw(P, 3.6, '#8C6A4C') + front;
  }

  return { disc, leafSVG };
})();
