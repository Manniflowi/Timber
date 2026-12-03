/* Holzkarten – Dein Baum
   Prozedural gezeichneter Baum für alle 15 Kursarten: wächst mit Credits, welkt bei Lernpausen, trägt Früchte. */

const TREE = (() => {
  const TAU = Math.PI * 2;
  const f1 = n => Math.round(n * 10) / 10;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function hashSeed(str) { let h = 2166136261; for (const c of String(str)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const hex2rgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const rgb2hex = r => '#' + r.map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); };
  const darken = (c, t) => mix(c, '#000000', t);
  const lighten = (c, t) => mix(c, '#ffffff', t);

  /* ---------- Stufen ---------- */
  const FULL = 1500;
  const STAGES = [
    { min: 0, name: 'Samen' }, { min: 50, name: 'Keimling' }, { min: 150, name: 'Setzling' },
    { min: 350, name: 'Jungbaum' }, { min: 650, name: 'Baum' }, { min: 1000, name: 'Großer Baum' }, { min: FULL, name: 'Trägt Früchte' }
  ];
  function stage(c) {
    let i = 0; STAGES.forEach((s, k) => { if (c >= s.min) i = k; });
    const nx = STAGES[i + 1];
    return { idx: i, name: STAGES[i].name, next: nx ? nx.min : null, nextName: nx ? nx.name : null, progress: nx ? (c - STAGES[i].min) / (nx.min - STAGES[i].min) : 1 };
  }
  const growthOf = c => clamp(c / FULL, 0, 1) ** .7;
  const fruitOf = c => clamp((c - 1150) / 350, 0, 1);

  /* ---------- Arten ---------- */
  const WILT = ['#6E5A33', '#977A3D', '#C4A55A'];
  const SP = {
    esche:       { type: 'broad', trunk: .40, spread: 28, ratio: .77, up: .30, jitter: 12, b3: .30, leafR: 17, sparse: .22, leaf: ['#477733', '#5E9540', '#95C262'], bark: ['#A9A69C', '#6D6A61'], barkStyle: 'fissure', fruit: 'esche', fruitName: 'Flügelnüsse' },
    stieleiche:  { type: 'broad', trunk: .32, spread: 42, ratio: .72, up: .14, jitter: 24, b3: .50, leafR: 21, leaf: ['#3A6330', '#4F8639', '#80B256'], bark: ['#7A6A5D', '#463A30'], barkStyle: 'fissure', fruit: 'eichel', fruitName: 'Eicheln' },
    robinie:     { type: 'broad', trunk: .38, spread: 32, ratio: .74, up: .28, jitter: 16, b3: .35, leafR: 16, sparse: .28, leaf: ['#58873A', '#74A44B', '#A8CD6E'], bark: ['#615A52', '#332F2B'], barkStyle: 'fissure', fruit: 'huelse', fruitName: 'Hülsen' },
    rotbuche:    { type: 'broad', trunk: .36, spread: 32, ratio: .75, up: .3, jitter: 10, b3: .35, leafR: 23, leaf: ['#3C7332', '#579A3E', '#8FC45E'], bark: ['#AEB3B2', '#757B7A'], barkStyle: 'smooth', fruit: 'buchecker', fruitName: 'Bucheckern' },
    hainbuche:   { type: 'broad', trunk: .32, spread: 34, ratio: .74, up: .28, jitter: 14, b3: .40, leafR: 20, leaf: ['#3B6E33', '#538C43', '#86BA5E'], bark: ['#9AA69D', '#66716A'], barkStyle: 'fluted', fruit: 'hainfrucht', fruitName: 'Flügelnüsschen' },
    bergahorn:   { type: 'broad', trunk: .34, spread: 36, ratio: .74, up: .28, jitter: 12, b3: .45, leafR: 24, leaf: ['#34652D', '#4B8939', '#7CB451'], bark: ['#9C8F7F', '#625749'], barkStyle: 'plates', fruit: 'ahorn', fruitName: 'Propeller-Früchte' },
    birke:       { type: 'broad', trunk: .48, spread: 22, ratio: .78, up: .3, jitter: 10, b3: .25, droop: .6, leafR: 12, hang: true, leaf: ['#5A9142', '#7BAF55', '#B3D57C'], bark: ['#F4F1EA', '#CFCAC0'], barkStyle: 'birch', fruit: 'kaetzchen', fruitName: 'Kätzchen' },
    schwarzerle: { type: 'broad', trunk: .42, spread: 22, ratio: .75, up: .42, jitter: 10, b3: .30, leafR: 19, leaf: ['#2D572B', '#3E7237', '#6A9D51'], bark: ['#5C5650', '#2E2A26'], barkStyle: 'fissure', fruit: 'erle', fruitName: 'Zäpfchen' },
    schwarzpappel: { type: 'broad', trunk: .40, spread: 26, ratio: .79, up: .36, jitter: 14, b3: .35, leafR: 22, leaf: ['#3C6C35', '#548B45', '#87B866'], bark: ['#5E5750', '#2F2B27'], barkStyle: 'fissure', fruit: 'wolle', fruitName: 'Samenwolle' },
    salweide:    { type: 'broad', trunk: .26, spread: 34, ratio: .72, up: .28, jitter: 14, b3: .35, multi: true, leafR: 15, center: .2, leaf: ['#5A7A4D', '#779769', '#AAC09A'], bark: ['#776E64', '#463F38'], barkStyle: 'fissure', fruit: 'weidenkaetzchen', fruitName: 'Kätzchen' },
    weisstanne:  { type: 'tiers', crownStart: .10, wmax: .30, shapeExp: 1.0, droop: -.15, teeth: 9, overlap: 1.75, leaf: ['#1E4733', '#2B6044', '#4D8662'], bark: ['#C7CAC4', '#8E928C'], fruit: 'tannenzapfen', fruitName: 'aufrechte Zapfen' },
    fichte:      { type: 'tiers', crownStart: .08, wmax: .23, shapeExp: .95, droop: .55, teeth: 7, overlap: 1.8, leaf: ['#1C432E', '#285A3C', '#447752'], bark: ['#9A6A50', '#5E3E2C'], fruit: 'fichtenzapfen', fruitName: 'hängende Zapfen' },
    douglasie:   { type: 'tiers', crownStart: .10, wmax: .27, shapeExp: .92, droop: .35, teeth: 8, overlap: 1.75, leaf: ['#26513A', '#356B4A', '#5A9269'], bark: ['#7A5640', '#46301F'], fruit: 'douglaszapfen', fruitName: 'Zapfen mit Dreizack' },
    laerche:     { type: 'tiers', crownStart: .12, wmax: .25, shapeExp: 1.0, droop: .2, teeth: 11, overlap: 1.3, airy: true, leaf: ['#5A9449', '#78B464', '#A9D38D'], bark: ['#86766A', '#54473E'], fruit: 'laerchenzapfen', fruitName: 'kleine Zapfen' },
    waldkiefer:  { type: 'broad', pine: true, trunk: .66, spread: 36, ratio: .64, up: .26, jitter: 14, b3: .3, leafR: 22, flat: true, maxD: 5, center: .7, leaf: ['#2D574D', '#3E7264', '#6A9C88'], bark: ['#C9774A', '#6B4A3A'], barkStyle: 'pine', fruit: 'kiefernzapfen', fruitName: 'Zapfen' }
  };

  let uid = 0;
  const nid = p => p + (++uid);

  /* =====================================================================
     LAUBBAUM (und Kiefer): verzweigtes Skelett + Laubwolken
     ===================================================================== */
  const skelCache = {};
  function skeleton(id, p, seed) {
    const key = id + ':' + seed;
    if (skelCache[key]) return skelCache[key];
    const r = rng(seed ^ hashSeed(id));
    const maxD = p.maxD || 6;
    const segs = [];
    function grow(x, y, ang, len, w, d, parent) {
      const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
      const seg = { x1: x, y1: y, x2, y2, w1: w, w2: w * .66, d, kids: [], bend: (r() - .5) * len * .16, lr: .8 + r() * .4, back: r() < .32, rr: r() };
      const idx = segs.push(seg) - 1;
      if (parent != null) segs[parent].kids.push(idx);
      if (d >= maxD) return;
      const n = r() < p.b3 ? 3 : 2;
      for (let i = 0; i < n; i++) {
        const side = n === 2 ? (i ? 1 : -1) : i - 1;
        let a = ang + side * p.spread * Math.PI / 180 * (.7 + r() * .6) + (r() - .5) * p.jitter * Math.PI / 180;
        let dx = Math.cos(a), dy = Math.sin(a);
        dy -= p.up;
        dx -= (x2 / 100) * (p.center != null ? p.center : .6);
        if (p.droop && d >= 2) dy += p.droop * (d / maxD) * 1.3;
        a = Math.atan2(dy, dx);
        const l = len * p.ratio * (.85 + r() * .3) * (n === 3 && side === 0 ? .88 : 1);
        grow(x2, y2, a, l, w * .64, d + 1, idx);
      }
    }
    if (p.multi) {
      [-128, -90, -52].forEach((deg, k) => grow((k - 1) * 5, 0, deg * Math.PI / 180, 100 * p.trunk * (k === 1 ? 1.15 : .95), 8, 0, null));
    } else {
      grow(0, 0, -Math.PI / 2 + (r() - .5) * .06, 100 * p.trunk, 14, 0, null);
    }
    // Einpassen: Breite und Höhe des ausgewachsenen Baums
    let minX = 0, maxX = 0, minY = 0;
    for (const s of segs) if (!s.kids.length) {
      const R = p.leafR * 1.1;
      minX = Math.min(minX, s.x2 - R); maxX = Math.max(maxX, s.x2 + R); minY = Math.min(minY, s.y2 - R);
    }
    const out = { segs, maxD, fit: Math.min(150 / Math.max(-minX, maxX), 214 / -minY), width: maxX - minX };
    skelCache[key] = out;
    return out;
  }

  const s0 = D => 1; // Stammhöhe ist in Baumeinheiten fest
  function broadTree(id, p, st) {
    const { segs, maxD, fit } = skeleton(id, p, st.seed);
    const g = st.g, s = .16 + .84 * g;
    const D = 1 + g * maxD;
    const r = rng(st.seed + 7);
    const wilt = st.wilt || 0;
    const cols = p.leaf.map((c, i) => mix(c, WILT[i], wilt * .85));
    const leafScale = Math.pow(s, -.42);
    const vis = seg => clamp(D - seg.d, 0, 1);

    // sichtbare Äste
    const branches = [], clusters = [];
    const trunkTop = segs[0].y2 * s0(D);
    segs.forEach((seg, i) => {
      const pf = vis(seg); if (pf <= 0) return;
      const x2 = seg.x1 + (seg.x2 - seg.x1) * pf, y2 = seg.y1 + (seg.y2 - seg.y1) * pf;
      branches.push({ seg, x2, y2, pf });
      const visKids = seg.kids.filter(k => vis(segs[k]) > 0).length;
      const lastLevels = seg.d >= Math.floor(D) - 1;
      if ((visKids === 0 || lastLevels) && (seg.d >= 1 || D < 2.2)) {
        if (p.sparse && seg.rr < p.sparse && visKids) return;
        if (wilt && seg.rr > 1 - wilt * .45) return;
        let R = p.leafR * seg.lr * leafScale * Math.sqrt(pf) * (visKids ? .8 : 1);
        if (p.pine && seg.d < Math.min(3, Math.floor(D) - 1)) return;
        if (!p.multi && !p.hang && D > 3 && y2 > trunkTop * .92) return; // keine Laubwolken zu tief am Stamm
        clusters.push({ x: x2, y: y2, R, back: seg.back, rr: seg.rr });
        if (seg.d >= 2 && pf === 1 && !p.sparse) clusters.push({ x: (seg.x1 + x2) / 2, y: (seg.y1 + y2) / 2, R: R * .85, back: seg.rr < .5, rr: (seg.rr * 7) % 1 });
      }
    });
    branches.sort((a, b) => a.seg.d - b.seg.d);

    const gid = nid('bt');
    let out = `<defs><linearGradient id="${gid}b" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="${p.bark[0]}"/><stop offset="1" stop-color="${p.bark[1]}"/></linearGradient>`;
    if (p.barkStyle === 'pine') out += `<linearGradient id="${gid}p" x1="0" x2="0" y1="1" y2="0" gradientUnits="objectBoundingBox"><stop offset="0" stop-color="#6E5446"/><stop offset=".45" stop-color="#B8693F"/><stop offset="1" stop-color="#E08A55"/></linearGradient>`;
    out += `</defs>`;
    out += `<g transform="scale(${f1(fit * s * 100) / 100})">`;

    const ell = (c, dx, dy, k, fill, op) => p.flat
      ? `<ellipse cx="${f1(c.x + dx * c.R)}" cy="${f1(c.y + dy * c.R)}" rx="${f1(c.R * k * 1.4)}" ry="${f1(c.R * k * .72)}" fill="${fill}"${op ? ` opacity="${op}"` : ''}/>`
      : `<circle cx="${f1(c.x + dx * c.R)}" cy="${f1(c.y + dy * c.R)}" r="${f1(c.R * k)}" fill="${fill}"${op ? ` opacity="${op}"` : ''}/>`;

    // hintere Laubwolken
    out += clusters.filter(c => c.back).map(c => ell(c, .1, .12, 1.02, darken(cols[0], .18))).join('');

    // Äste
    const trunkFill = p.barkStyle === 'pine' ? `url(#${gid}p)` : `url(#${gid}b)`;
    for (const b of branches) {
      const { seg } = b;
      const w1 = seg.w1, w2 = seg.d === 0 ? seg.w2 * 1.05 : seg.w2;
      const dx = b.x2 - seg.x1, dy = b.y2 - seg.y1, L = Math.hypot(dx, dy) || 1;
      const nx = -dy / L, ny = dx / L;
      const mx = (seg.x1 + b.x2) / 2 + nx * seg.bend * b.pf, my = (seg.y1 + b.y2) / 2 + ny * seg.bend * b.pf;
      const flare = seg.d === 0 ? 1.7 : 1;
      const pts = `M${f1(seg.x1 + nx * w1 / 2 * flare)},${f1(seg.y1 + ny * w1 / 2 * flare)}Q${f1(mx + nx * (w1 + w2) / 4)},${f1(my + ny * (w1 + w2) / 4)} ${f1(b.x2 + nx * w2 / 2)},${f1(b.y2 + ny * w2 / 2)}L${f1(b.x2 - nx * w2 / 2)},${f1(b.y2 - ny * w2 / 2)}Q${f1(mx - nx * (w1 + w2) / 4)},${f1(my - ny * (w1 + w2) / 4)} ${f1(seg.x1 - nx * w1 / 2 * flare)},${f1(seg.y1 - ny * w1 / 2 * flare)}Z`;
      const fill = seg.d <= 1 ? trunkFill : (p.barkStyle === 'birch' ? (seg.d > 2 ? '#5E5248' : p.bark[1]) : darken(p.bark[1], .05));
      out += `<path d="${pts}" fill="${fill}"/>`;
      if (seg.d <= 1 && w1 > 3) {
        // Schattenseite
        out += `<path d="M${f1(seg.x1 - nx * w1 * .05)},${f1(seg.y1 - ny * w1 * .05)}Q${f1(mx)},${f1(my)} ${f1(b.x2)},${f1(b.y2)}L${f1(b.x2 - nx * w2 / 2)},${f1(b.y2 - ny * w2 / 2)}Q${f1(mx - nx * (w1 + w2) / 4)},${f1(my - ny * (w1 + w2) / 4)} ${f1(seg.x1 - nx * w1 / 2 * flare)},${f1(seg.y1 - ny * w1 / 2 * flare)}Z" fill="#000" opacity=".16"/>`;
        out += barkMarks(p, seg, b, nx, ny, w1, w2, r);
      }
    }

    // vordere Laubwolken in drei Durchgängen: Schatten, Grundton, Licht
    const front = clusters.filter(c => !c.back).sort((a, b) => b.y - a.y);
    // geschlossene Kronensilhouette als Grundfläche (keine Löcher, ruhiger Umriss)
    if (!p.hang && !p.pine && front.length > 4) {
      const pts = [];
      for (const c of front) for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; pts.push([c.x + .16 * c.R + Math.cos(a) * c.R * .62, c.y + .2 * c.R + Math.sin(a) * c.R * .62]); }
      const h = hull(pts);
      const sw = Math.max(4, front[0].R * .5);
      out += `<path d="M${h.map(q => f1(q[0]) + ',' + f1(q[1])).join('L')}Z" fill="${darken(cols[0], .06)}" stroke="${darken(cols[0], .06)}" stroke-width="${f1(sw)}" stroke-linejoin="round" opacity="${f1(1 - wilt * .55)}"/>`;
    }
    out += front.map(c => ell(c, .16, .2, 1, cols[0])).join('');
    out += front.map(c => ell(c, 0, 0, .9, cols[1])).join('');
    if (front.length) {
      let y0 = Infinity, y1 = -Infinity, x0 = Infinity, x1 = -Infinity;
      for (const c of front) { y0 = Math.min(y0, c.y); y1 = Math.max(y1, c.y); x0 = Math.min(x0, c.x); x1 = Math.max(x1, c.x); }
      const hiCol = mix(cols[1], cols[2], .55);
      const lit = front.filter(c => (c.y - y0) / (y1 - y0 || 1) < .62 && (c.x - x0) / (x1 - x0 || 1) < .78);
      out += lit.map(c => ell(c, -.22, -.26, .6, hiCol)).join('');
      out += lit.filter(c => c.rr > .4).map(c => ell(c, -.34, -.4, .3, cols[2], .85)).join('');
      // Blatt-Textur
      let tx = '';
      for (const c of front) {
        const n = 2;
        for (let k = 0; k < n; k++) {
          const a = (c.rr * 10 + k * 2.3) % TAU, d = c.R * .55;
          const x = c.x + Math.cos(a) * d, y = c.y + Math.sin(a) * d;
          tx += `<path d="M${f1(x)},${f1(y)}q${f1(c.R * .12)},${f1(-c.R * .14)} ${f1(c.R * .26)},0q${f1(-c.R * .12)},${f1(c.R * .14)} ${f1(-c.R * .26)},0z" fill="${darken(cols[1], .14)}" opacity=".55"/>`;
        }
      }
      out += tx;
    }

    // Birke: hängende Zweige
    if (p.hang && D > 3) {
      let h = '';
      for (const c of front) {
        if (c.rr < .25) continue;
        for (let k = -1; k <= 1; k++) {
          const x0 = c.x + k * c.R * .5, y0 = c.y + c.R * .3, len = c.R * (1.6 + c.rr);
          h += `<path d="M${f1(x0)},${f1(y0)}q${f1(k * 2)},${f1(len * .5)} ${f1(k * 3)},${f1(len)}" stroke="${darken(cols[0], .2)}" stroke-width=".7" fill="none"/>`;
          for (let q = 1; q <= 3; q++) h += `<circle cx="${f1(x0 + k * q)}" cy="${f1(y0 + len * q / 3.2)}" r="${f1(c.R * .14)}" fill="${q % 2 ? cols[1] : cols[2]}"/>`;
        }
      }
      out += h;
    }

    // Früchte
    if (st.fruit > 0) {
      const n = Math.round(st.fruit * 13), rf = rng(st.seed + 99), u = 8 / fit;
      let fr = '';
      for (let k = 0; k < n && front.length; k++) {
        const c = front[Math.floor(rf() * front.length)];
        const x = c.x + (rf() - .5) * c.R * 1.3, y = c.y + (rf() - .1) * c.R * .8;
        fr += FRUIT[p.fruit](x, y, u, st.fruit, rf);
      }
      out += fr;
    }
    out += `</g>`;
    return { svg: out, halfW: Math.min(150, skeleton(id, p, st.seed).width * fit * s / 2) };
  }

  function hull(P) {
    const pts = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], up = [];
    for (const p of pts) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = pts.length - 1; i >= 0; i--) { const p = pts[i]; while (up.length >= 2 && cross(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }

  function barkMarks(p, seg, b, nx, ny, w1, w2, r) {
    let o = '';
    const lerp = (t) => [seg.x1 + (b.x2 - seg.x1) * t, seg.y1 + (b.y2 - seg.y1) * t];
    if (p.barkStyle === 'birch') {
      for (let k = 0; k < 7; k++) {
        const t = .08 + k * .13 + r() * .05, [x, y] = lerp(t), w = w1 + (w2 - w1) * t;
        const off = (r() - .5) * w * .5;
        o += `<path d="M${f1(x + nx * off - nx * w * .25)},${f1(y + ny * off - ny * w * .25)}l${f1(nx * w * (.3 + r() * .25))},${f1(ny * w * (.3 + r() * .25))}" stroke="#2A2A2A" stroke-width="${f1(.8 + r() * 1.2)}" stroke-linecap="round"/>`;
      }
    } else if (p.barkStyle === 'fissure' || p.barkStyle === 'plates' || p.barkStyle === 'pine') {
      const n = p.barkStyle === 'plates' ? 5 : 4;
      for (let k = 0; k < n; k++) {
        const off = (k / (n - 1) - .5) * .7;
        const t0 = r() * .25, t1 = .6 + r() * .4;
        const [xa, ya] = lerp(t0), [xb, yb] = lerp(t1);
        const wa = w1 + (w2 - w1) * t0, wb = w1 + (w2 - w1) * t1;
        o += `<path d="M${f1(xa + nx * wa * off)},${f1(ya + ny * wa * off)}L${f1(xb + nx * wb * off)},${f1(yb + ny * wb * off)}" stroke="#000" stroke-opacity="${p.barkStyle === 'pine' ? .18 : .22}" stroke-width="${p.barkStyle === 'plates' ? .5 : .7}" stroke-dasharray="${p.barkStyle === 'plates' ? '3 2' : '6 1.5'}"/>`;
      }
    } else if (p.barkStyle === 'fluted') {
      for (const off of [-.25, .1, .32]) {
        const [xa, ya] = lerp(.02), [xb, yb] = lerp(.95);
        o += `<path d="M${f1(xa + nx * w1 * off)},${f1(ya + ny * w1 * off)}Q${f1((xa + xb) / 2 + nx * w1 * (off + .1))},${f1((ya + yb) / 2)} ${f1(xb + nx * w2 * off)},${f1(yb + ny * w2 * off)}" stroke="#fff" stroke-opacity=".18" stroke-width=".9" fill="none"/>`;
      }
    } else if (p.barkStyle === 'smooth') {
      const [xa, ya] = lerp(.05), [xb, yb] = lerp(.9);
      o += `<path d="M${f1(xa + nx * w1 * .28)},${f1(ya)}L${f1(xb + nx * w2 * .28)},${f1(yb)}" stroke="#fff" stroke-opacity=".22" stroke-width="1.1"/>`;
    }
    return o;
  }

  /* =====================================================================
     NADELBAUM in Etagen (Tanne, Fichte, Douglasie, Lärche)
     ===================================================================== */
  function tierTree(id, p, st) {
    const g = st.g, s = .16 + .84 * g;
    const H = 214, fit = 1;
    const r = rng(st.seed ^ hashSeed(id));
    const wilt = st.wilt || 0;
    const cols = p.leaf.map((c, i) => mix(c, WILT[i], wilt * .7));
    const N = Math.round(4 + g * 10);
    const c0 = H * p.crownStart, ch = H - c0;
    const th = ch / N * p.overlap;
    let out = `<g transform="scale(${f1(s * 100) / 100})">`;
    // Stamm
    out += `<path d="M-6,0L-1.2,${-H}L1.2,${-H}L6,0Z" fill="${p.bark[0]}"/><path d="M0,0L0,${-H}L1.2,${-H}L6,0Z" fill="${p.bark[1]}"/>`;
    out += `<path d="M-9,1Q-6,-3 -5,-8L5,-8Q6,-3 9,1Z" fill="${p.bark[1]}"/>`;
    const tierTips = [];
    for (let i = 0; i < N; i++) {
      const t = i / N;
      const yb = -c0 - t * ch;
      const w = p.wmax * H * Math.pow(1 - t, p.shapeExp) * (.9 + r() * .2) + 3;
      const ap = yb - th;
      const sag = x => p.droop * w * .35 * Math.pow(Math.abs(x) / w, 1.5);
      const k = Math.max(3, Math.round(2 * w / p.teeth));
      const td = p.teeth * .55;
      const pts = [];
      for (let j = 0; j <= k; j++) {
        const x = -w + 2 * w * j / k;
        pts.push([x, yb + sag(x)]);
        if (j < k) { const xm = x + w / k; pts.push([xm + (r() - .5) * 2, yb + sag(xm) + td * (.7 + r() * .6)]); }
      }
      const mid = pts.findIndex(q => q[0] >= 0);
      const left = pts.slice(0, mid + 1), right = pts.slice(mid);
      const L = left[0], Rr = right[right.length - 1];
      const tierDead = wilt > 0 && r() < wilt * .35;
      const cl = tierDead ? WILT[1] : cols[1], cd = tierDead ? WILT[0] : cols[0];
      const lp = `M0,${f1(ap)}Q${f1(-w * .3)},${f1(yb - th * .4)} ${f1(L[0])},${f1(L[1])}` + left.slice(1).map(q => `L${f1(q[0])},${f1(q[1])}`).join('') + `L0,${f1(yb)}Z`;
      const rp = `M0,${f1(ap)}L0,${f1(yb)}` + right.map(q => `L${f1(q[0])},${f1(q[1])}`).join('') + `Q${f1(w * .3)},${f1(yb - th * .4)} 0,${f1(ap)}Z`;
      out += `<g${p.airy ? ' opacity=".92"' : ''}><path d="${lp}" fill="${cl}"/><path d="${rp}" fill="${cd}"/>`;
      out += `<path d="M0,${f1(ap)}Q${f1(-w * .3)},${f1(yb - th * .4)} ${f1(L[0])},${f1(L[1])}" stroke="${cols[2]}" stroke-width="1.3" fill="none" opacity=".75"/>`;
      if (p.airy) out += `<path d="M0,${f1(yb - th * .2)}L${f1(-w * .9)},${f1(yb + sag(-w * .9))}M0,${f1(yb - th * .2)}L${f1(w * .9)},${f1(yb + sag(w * .9))}" stroke="${p.bark[1]}" stroke-width=".8" opacity=".55"/>`;
      out += `</g>`;
      tierTips.push({ yb, w, ap, sag });
    }
    // Spitze
    const top = -H;
    out += `<path d="M0,${f1(top - 10)}L-4,${f1(top + 8)}L4,${f1(top + 8)}Z" fill="${cols[1]}"/><path d="M0,${f1(top - 10)}L0,${f1(top + 8)}L4,${f1(top + 8)}Z" fill="${cols[0]}"/>`;
    // Zapfen
    if (st.fruit > 0) {
      const n = Math.round(st.fruit * 14), rf = rng(st.seed + 99), u = 8.5;
      let fr = '';
      for (let k = 0; k < n; k++) {
        const upright = p.fruit === 'tannenzapfen' || p.fruit === 'laerchenzapfen';
        const pool = upright ? tierTips.slice(Math.floor(tierTips.length * .55)) : tierTips.slice(0, Math.ceil(tierTips.length * .8));
        const tt = pool[Math.floor(rf() * pool.length)]; if (!tt) break;
        const side = rf() < .5 ? -1 : 1, x = side * tt.w * (.35 + rf() * .5);
        const y = upright ? tt.yb - th * .35 + Math.abs(x) * .25 : tt.yb + tt.sag(x) + 2;
        fr += FRUIT[p.fruit](x, y, u, st.fruit, rf);
      }
      out += fr;
    }
    out += `</g>`;
    return { svg: out, halfW: (p.wmax * H + 3) * s };
  }

  /* =====================================================================
     FRÜCHTE (in Baumeinheiten, u = Größe, rp = Reife 0..1)
     ===================================================================== */
  const FRUIT = {
    eichel(x, y, u, rp) {
      const nut = mix('#8CAA48', '#B57A3B', rp);
      let o = `<path d="M${f1(x)},${f1(y - u * .6)}L${f1(x)},${f1(y)}" stroke="#6B5530" stroke-width="${f1(u * .1)}"/>`;
      for (const dx of [-.3, .3]) {
        o += `<ellipse cx="${f1(x + dx * u)}" cy="${f1(y + u * .5)}" rx="${f1(u * .3)}" ry="${f1(u * .45)}" fill="${nut}"/><ellipse cx="${f1(x + dx * u - u * .08)}" cy="${f1(y + u * .45)}" rx="${f1(u * .08)}" ry="${f1(u * .2)}" fill="#fff" opacity=".3"/>`;
        o += `<path d="M${f1(x + dx * u - u * .36)},${f1(y + u * .2)}a${f1(u * .36)},${f1(u * .26)} 0 0 1 ${f1(u * .72)},0z" fill="#7A5A32"/>`;
      }
      return o;
    },
    buchecker(x, y, u, rp) {
      const c = mix('#93AE58', '#8A5A30', rp);
      let o = '';
      for (let k = 0; k < 10; k++) { const a = k / 10 * TAU; o += `<path d="M${f1(x + Math.cos(a) * u * .35)},${f1(y + Math.sin(a) * u * .35)}l${f1(Math.cos(a) * u * .18)},${f1(Math.sin(a) * u * .18)}" stroke="${darken(c, .2)}" stroke-width="${f1(u * .06)}"/>`; }
      o += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(u * .38)}" fill="${c}"/><path d="M${f1(x - u * .38)},${f1(y)}h${f1(u * .76)}M${f1(x)},${f1(y - u * .38)}v${f1(u * .76)}" stroke="${darken(c, .35)}" stroke-width="${f1(u * .06)}"/>`;
      return o;
    },
    ahorn(x, y, u, rp) {
      const c = mix('#A1C462', '#C9A35A', rp);
      let o = '';
      for (const s of [-1, 1]) o += `<path d="M${f1(x)},${f1(y)}q${f1(s * u * .2)},${f1(u * .5)} ${f1(s * u * .85)},${f1(u * 1.15)}q${f1(-s * u * .35)},${f1(u * .1)} ${f1(-s * u * .65)},${f1(-u * .55)}z" fill="${c}" stroke="${darken(c, .25)}" stroke-width="${f1(u * .04)}"/>`;
      o += `<circle cx="${f1(x - u * .12)}" cy="${f1(y + u * .12)}" r="${f1(u * .15)}" fill="${darken(c, .3)}"/><circle cx="${f1(x + u * .12)}" cy="${f1(y + u * .12)}" r="${f1(u * .15)}" fill="${darken(c, .3)}"/>`;
      return o;
    },
    esche(x, y, u, rp, rf) {
      const c = mix('#A9C76E', '#B89A5A', rp);
      let o = '';
      for (let k = -2; k <= 2; k++) { const a = Math.PI / 2 + k * .22; o += `<ellipse cx="${f1(x + Math.cos(a) * u * .7)}" cy="${f1(y + Math.sin(a) * u * .7)}" rx="${f1(u * .16)}" ry="${f1(u * .62)}" transform="rotate(${f1(k * -12)} ${f1(x + Math.cos(a) * u * .7)} ${f1(y + Math.sin(a) * u * .7)})" fill="${c}" stroke="${darken(c, .25)}" stroke-width="${f1(u * .03)}"/>`; }
      return o;
    },
    huelse(x, y, u, rp) {
      const c = mix('#7F9C4C', '#5A3A28', rp);
      let o = '';
      for (const dx of [-.25, .2]) o += `<path d="M${f1(x + dx * u)},${f1(y)}q${f1(u * .35)},${f1(u * .9)} ${f1(u * .05)},${f1(u * 1.8)}q${f1(u * .05)},${f1(-u * .95)} ${f1(-u * .3)},${f1(-u * 1.75)}z" fill="${c}" stroke="${darken(c, .3)}" stroke-width="${f1(u * .04)}"/>`;
      return o;
    },
    hainfrucht(x, y, u, rp) {
      const c = mix('#ADCB7C', '#CBB77C', rp);
      let o = '';
      for (let k = 0; k < 3; k++) {
        const yy = y + k * u * .55, xx = x + (k % 2 ? u * .25 : -u * .25);
        o += `<path d="M${f1(xx)},${f1(yy)}l${f1(-u * .32)},${f1(u * .38)}l${f1(u * .1)},${f1(-u * .38)}l${f1(u * .22)},${f1(u * .5)}l${f1(u * .22)},${f1(-u * .5)}l${f1(u * .1)},${f1(u * .38)}z" fill="${c}" stroke="${darken(c, .25)}" stroke-width="${f1(u * .04)}"/>`;
      }
      return o;
    },
    kaetzchen(x, y, u, rp) {
      const c = mix('#8C9C5C', '#7A5A3A', rp);
      return `<path d="M${f1(x)},${f1(y)}q${f1(u * .25)},${f1(u * .8)} ${f1(u * .05)},${f1(u * 1.5)}" stroke="${c}" stroke-width="${f1(u * .28)}" stroke-linecap="round" fill="none"/><path d="M${f1(x)},${f1(y)}q${f1(u * .25)},${f1(u * .8)} ${f1(u * .05)},${f1(u * 1.5)}" stroke="${darken(c, .3)}" stroke-width="${f1(u * .28)}" stroke-dasharray="${f1(u * .06)} ${f1(u * .16)}" fill="none"/>`;
    },
    erle(x, y, u, rp) {
      const c = mix('#5E7A3A', '#3E2C20', rp);
      let o = '';
      for (const [dx, dy] of [[-.3, .5], [0, .7], [.3, .45]]) o += `<path d="M${f1(x)},${f1(y)}L${f1(x + dx * u)},${f1(y + dy * u - u * .2)}" stroke="#5a4a3a" stroke-width="${f1(u * .05)}"/><ellipse cx="${f1(x + dx * u)}" cy="${f1(y + dy * u)}" rx="${f1(u * .18)}" ry="${f1(u * .26)}" fill="${c}"/>`;
      return o;
    },
    wolle(x, y, u, rp, rf) {
      let o = '';
      const n = 2 + Math.round(rp * 3);
      for (let k = 0; k < n; k++) o += `<circle cx="${f1(x + (rf() - .5) * u)}" cy="${f1(y + (rf() - .3) * u * .8)}" r="${f1(u * (.22 + rf() * .18))}" fill="#FFFFFF" opacity=".92"/>`;
      return o;
    },
    weidenkaetzchen(x, y, u, rp) {
      const c = mix('#ECEADD', '#E8CF4E', rp);
      return `<ellipse cx="${f1(x)}" cy="${f1(y - u * .3)}" rx="${f1(u * .28)}" ry="${f1(u * .48)}" fill="${c}" stroke="${darken(c, .15)}" stroke-width="${f1(u * .04)}"/><ellipse cx="${f1(x - u * .08)}" cy="${f1(y - u * .42)}" rx="${f1(u * .1)}" ry="${f1(u * .2)}" fill="#fff" opacity=".6"/>`;
    },
    tannenzapfen(x, y, u, rp) {
      const c = mix('#6E5A88', '#7A5A3A', rp);
      return `<rect x="${f1(x - u * .2)}" y="${f1(y - u * 1.3)}" width="${f1(u * .4)}" height="${f1(u * 1.3)}" rx="${f1(u * .2)}" fill="${c}"/><path d="M${f1(x - u * .2)},${f1(y - u * .9)}h${f1(u * .4)}M${f1(x - u * .2)},${f1(y - u * .55)}h${f1(u * .4)}M${f1(x - u * .2)},${f1(y - u * .25)}h${f1(u * .4)}" stroke="${darken(c, .3)}" stroke-width="${f1(u * .05)}"/><rect x="${f1(x - u * .12)}" y="${f1(y - u * 1.22)}" width="${f1(u * .08)}" height="${f1(u * 1.1)}" rx="${f1(u * .04)}" fill="#fff" opacity=".25"/>`;
    },
    fichtenzapfen(x, y, u, rp) {
      const c = mix('#7F6E3C', '#8A5A36', rp);
      let o = `<rect x="${f1(x - u * .19)}" y="${f1(y)}" width="${f1(u * .38)}" height="${f1(u * 1.5)}" rx="${f1(u * .19)}" fill="${c}"/>`;
      for (let k = 1; k < 5; k++) o += `<path d="M${f1(x - u * .19)},${f1(y + k * u * .28)}l${f1(u * .19)},${f1(u * .1)}l${f1(u * .19)},${f1(-u * .1)}" stroke="${darken(c, .35)}" stroke-width="${f1(u * .04)}" fill="none"/>`;
      return o;
    },
    douglaszapfen(x, y, u, rp) {
      const c = mix('#8E7E4C', '#9A7048', rp);
      let o = `<ellipse cx="${f1(x)}" cy="${f1(y + u * .55)}" rx="${f1(u * .22)}" ry="${f1(u * .55)}" fill="${c}"/>`;
      for (let k = 0; k < 3; k++) o += `<path d="M${f1(x)},${f1(y + u * (.3 + k * .3))}l${f1(-u * .1)},${f1(u * .14)}M${f1(x)},${f1(y + u * (.3 + k * .3))}v${f1(u * .16)}M${f1(x)},${f1(y + u * (.3 + k * .3))}l${f1(u * .1)},${f1(u * .14)}" stroke="#E8D9A8" stroke-width="${f1(u * .035)}"/>`;
      return o;
    },
    laerchenzapfen(x, y, u, rp) {
      const c = mix('#B8787A', '#8A6450', rp);
      return `<ellipse cx="${f1(x)}" cy="${f1(y - u * .25)}" rx="${f1(u * .2)}" ry="${f1(u * .26)}" fill="${c}"/><path d="M${f1(x - u * .2)},${f1(y - u * .25)}h${f1(u * .4)}" stroke="${darken(c, .3)}" stroke-width="${f1(u * .04)}"/>`;
    },
    kiefernzapfen(x, y, u, rp) {
      const c = mix('#71804F', '#7A6450', rp);
      return `<path d="M${f1(x)},${f1(y + u * .75)}q${f1(-u * .3)},${f1(-u * .3)} ${f1(-u * .2)},${f1(-u * .65)}q${f1(u * .2)},${f1(-u * .15)} ${f1(u * .4)},0q${f1(u * .1)},${f1(u * .35)} ${f1(-u * .2)},${f1(u * .65)}z" fill="${c}" stroke="${darken(c, .3)}" stroke-width="${f1(u * .04)}"/>`;
    }
  };

  /* ---------- Keimling ---------- */
  function sprout(p, t, wilt) {
    const h = 6 + t * 18, c = mix(p.leaf[1], WILT[1], wilt * .8), d = mix(p.leaf[0], WILT[0], wilt * .8);
    let o = `<path d="M0,0q-2,${f1(-h * .5)} 0,${f1(-h)}" stroke="${mix('#7A8F4A', WILT[0], wilt)}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    if (p.type === 'tiers' || p.pine) {
      for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * .42; o += `<path d="M0,${f1(-h)}l${f1(Math.cos(a) * (5 + t * 4))},${f1(Math.sin(a) * (5 + t * 4))}" stroke="${k % 2 ? c : d}" stroke-width="1.3" stroke-linecap="round"/>`; }
    } else {
      o += `<ellipse cx="${f1(-4 - t * 2)}" cy="${f1(-h - 1)}" rx="${f1(4 + t * 2)}" ry="${f1(2.2 + t)}" transform="rotate(-20 ${f1(-4 - t * 2)} ${f1(-h - 1)})" fill="${c}"/><ellipse cx="${f1(4 + t * 2)}" cy="${f1(-h - 1)}" rx="${f1(4 + t * 2)}" ry="${f1(2.2 + t)}" transform="rotate(20 ${f1(4 + t * 2)} ${f1(-h - 1)})" fill="${d}"/>`;
    }
    o += `<ellipse cx="2" cy="0" rx="3.2" ry="1.6" fill="#7A5A3A"/>`;
    return { svg: o, halfW: 14 };
  }

  /* ---------- Baum allein (für Animation) ---------- */
  function treeOnly(id, credits, seed, wilt, zoom) {
    const p = SP[id]; if (!p) return { svg: '', halfW: 0 };
    const g = growthOf(credits);
    // Kamera rückt bei kleinen Bäumen näher heran
    const z = zoom === false ? 1 : 1 + 1.2 * Math.pow(1 - g, 2.2);
    const res = credits < 40 ? sprout(p, credits / 40, wilt) : (p.type === 'tiers' ? tierTree : broadTree)(id, p, { g, fruit: fruitOf(credits), seed, wilt });
    if (z === 1) return res;
    return { svg: `<g transform="scale(${f1(z * 100) / 100})">${res.svg}</g>`, halfW: res.halfW * z };
  }

  /* ---------- Himmel nach echter Tageszeit ---------- */
  const PAL = {
    night: { skyT: '#0E1A29', skyB: '#1C2A33', hillB: '#1A2D26', hillA: '#20382B', grA: '#28502F', grB: '#1C3824', grass: '#376A3C', night: 1, warm: 0 },
    dawn:  { skyT: '#5E80A8', skyB: '#F4BC8C', hillB: '#A3B593', hillA: '#90A97C', grA: '#7BA25B', grB: '#5F8846', grass: '#567F3D', night: .2, warm: 1 },
    day:   { skyT: '#BCDCF0', skyB: '#F4F1E5', hillB: '#CFE0BE', hillA: '#B8D3A2', grA: '#8DBA69', grB: '#6E9F4F', grass: '#5F9443', night: 0, warm: 0 },
    dusk:  { skyT: '#35507A', skyB: '#F2A167', hillB: '#879876', hillA: '#768F64', grA: '#6A8F4E', grB: '#50743A', grass: '#4A7134', night: .3, warm: 1 }
  };
  // Sonnenauf- und -untergang nach Jahreszeit (Mitte Deutschlands, ca. 51° N, 10° O)
  function sunTimes(date = new Date()) {
    const start = new Date(date.getFullYear(), 0, 1), N = Math.floor((date - start) / 864e5) + 1;
    const decl = -23.44 * Math.cos(TAU * (N + 10) / 365) * Math.PI / 180, lat = 51 * Math.PI / 180;
    const w0 = Math.acos(clamp(-Math.tan(lat) * Math.tan(decl), -1, 1));
    const dayLen = 2 * w0 * 180 / Math.PI / 15;
    const jan = new Date(date.getFullYear(), 0, 1).getTimezoneOffset();
    const dst = date.getTimezoneOffset() < jan ? 1 : 0;
    const noon = 12 + 20 / 60 + dst;
    return { rise: noon - dayLen / 2, set: noon + dayLen / 2 };
  }
  function keysFor(date) {
    const { rise, set } = sunTimes(date);
    return [[0, 'night'], [rise - 1.1, 'night'], [rise + .2, 'dawn'], [rise + 1.6, 'day'], [set - 1.4, 'day'], [set - .1, 'dusk'], [set + 1.2, 'night'], [24, 'night']];
  }
  function skyAt(hour, date = new Date()) {
    const h = ((hour % 24) + 24) % 24;
    const KEYS = keysFor(date);
    const { rise, set } = sunTimes(date);
    let i = 0; while (i < KEYS.length - 2 && KEYS[i + 1][0] <= h) i++;
    const [h0, a] = KEYS[i], [h1, b] = KEYS[i + 1];
    const t = h1 > h0 ? (h - h0) / (h1 - h0) : 0, A = PAL[a], B = PAL[b], o = { hour: h, rise, set };
    for (const k of Object.keys(A)) o[k] = typeof A[k] === 'number' ? A[k] + (B[k] - A[k]) * t : mix(A[k], B[k], t);
    return o;
  }
  const nowHour = () => { const d = new Date(); return d.getHours() + d.getMinutes() / 60; };
  // Farbfilter für Bäume: nachts kühler und dunkler, morgens/abends wärmer
  function lightMatrix(sk) {
    const n = sk.night, w = sk.warm * (1 - n);
    const r = (1 - .4 * n) * (1 + .07 * w), g = (1 - .36 * n) * (1 - .02 * w), b = (1 - .29 * n) * (1 - .1 * w);
    return `${f1(r * 100) / 100} 0 0 0 0  0 ${f1(g * 100) / 100} 0 0 0  0 0 ${f1(b * 100) / 100} 0 0  0 0 0 1 0`;
  }
  function skyDefs(id, sk) {
    return `<linearGradient id="${id}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sk.skyT}"/><stop offset="1" stop-color="${sk.skyB}"/></linearGradient>
      <filter id="${id}lt" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${lightMatrix(sk)}"/></filter>`;
  }

  /* ---------- Windrad (eiförmige Gondel, grüne Turmringe, getriebelos) ---------- */
  const reduceMotion = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function turbine(x, y, k, sk, idx, isNew) {
    const id = nid('wt');
    const spin = 7 + idx * 1.3, phase = (idx * 47) % 120;
    const rings = ['#2C7A4B', '#469455', '#6FAE6E', '#A3CB96', '#CFE3C4'];
    let s = `<g transform="translate(${f1(x)},${f1(y)}) scale(${k})"><g${isNew ? ' class="wt-new"' : ''}>`;
    s += `<defs><clipPath id="${id}c"><path d="M-3.4,0L-1.7,-100L1.7,-100L3.4,0Z"/></clipPath></defs>`;
    // Turm mit grünen Ringen am Fuß
    s += `<path d="M-3.4,0L-1.7,-100L1.7,-100L3.4,0Z" fill="#F3F4F1"/><path d="M0,0L0,-100L1.7,-100L3.4,0Z" fill="#D9DCD6"/>`;
    s += `<g clip-path="url(#${id}c)">${rings.map((c, i) => `<rect x="-4" y="${f1(-3.4 * (i + 1))}" width="8" height="3.5" fill="${c}"/>`).join('')}<rect x="0" y="-17" width="4" height="17" fill="#000" opacity=".12"/></g>`;
    // Gondel (Ei-Form) hinter der Nabe
    s += `<path d="M-6,-100C-6,-104.2 -1,-106 5,-105.6C10.5,-105.2 12.5,-102.4 12.5,-100C12.5,-97.6 10.5,-95 5,-94.6C-1,-94.3 -6,-95.8 -6,-100Z" fill="#F6F7F4" stroke="#CDD1CA" stroke-width=".35"/>`;
    s += `<path d="M-2,-95.4C2,-94.6 8,-94.6 11.4,-97.4C10,-95.3 6.5,-94.4 3,-94.5C1,-94.6 -.8,-94.9 -2,-95.4Z" fill="#000" opacity=".12"/>`;
    // Rotor
    const blade = `<path d="M0,0C2.4,-7 2.8,-28 .7,-46L-.3,-46C-1.5,-28 -1.8,-7 0,0Z" fill="#F7F8F5" stroke="#CCD0C9" stroke-width=".35"/>`;
    const anim = reduceMotion() ? '' : `<animateTransform attributeName="transform" type="rotate" from="${phase}" to="${phase + 360}" dur="${f1(spin)}s" repeatCount="indefinite"/>`;
    s += `<g transform="translate(-6.5,-100)"><g transform="rotate(${phase})">${anim}${blade}<g transform="rotate(120)">${blade}</g><g transform="rotate(240)">${blade}</g></g>`;
    s += `<circle r="2.9" fill="#F9FAF7" stroke="#C8CCC5" stroke-width=".4"/><circle cx="-.8" cy="-.8" r="1" fill="#fff"/></g>`;
    // Gefahrenfeuer nachts
    if (sk.night > .3) s += `<circle cx="5" cy="-106.4" r="1.3" fill="#FF3B30">${reduceMotion() ? '' : `<animate attributeName="opacity" values="1;1;.1;.1;1" dur="2s" begin="${f1(idx * .3)}s" repeatCount="indefinite"/>`}</circle>`;
    s += `</g></g>`;
    return s;
  }

  /* ---------- Szene ---------- */
  const BASE = { x: 180, y: 263 };
  function scene(state, opt = {}) {
    const { species, credits = 0, seed = 1, wilt = 0, forest = [], turbines = 0 } = state;
    const id = nid('sc');
    const mini = opt.mini;
    const sk = skyAt(opt.hour != null ? opt.hour : nowHour());
    // Sonnenbahn: Aufgang links, Untergang rechts – je nach Jahreszeit
    const st = (sk.hour - sk.rise) / (sk.set - sk.rise), sunUp = st > -.02 && st < 1.02;
    const sx = 30 + 300 * st, sy = 214 - 178 * Math.sin(Math.PI * clamp(st, 0, 1));
    const low = 1 - clamp((214 - sy) / 90, 0, 1);
    const sunCore = mix('#FFF4D2', '#FFA45E', low), sunGlow = mix('#FFF0C4', '#FF9A55', low);
    let s = `<defs>${skyDefs(id, sk)}
      <linearGradient id="${id}gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sk.grA}"/><stop offset="1" stop-color="${sk.grB}"/></linearGradient>
      <radialGradient id="${id}sun"><stop offset="0" stop-color="${sunGlow}" stop-opacity=".9"/><stop offset="1" stop-color="${sunGlow}" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}moon"><stop offset="0" stop-color="#E9EEF2" stop-opacity=".35"/><stop offset="1" stop-color="#E9EEF2" stop-opacity="0"/></radialGradient>
    </defs>`;
    s += `<rect width="360" height="300" fill="url(#${id}sky)"/>`;
    if (!mini) {
      // Sterne und Mond
      if (sk.night > .25) {
        const rs = rng(42), op = clamp((sk.night - .25) / .6, 0, 1);
        let stars = '';
        for (let k = 0; k < 38; k++) stars += `<circle cx="${f1(rs() * 360)}" cy="${f1(rs() * 170)}" r="${f1(.4 + rs() * .9)}" fill="#fff" opacity="${f1((.35 + rs() * .65) * op * 100) / 100}"/>`;
        s += stars;
        s += `<g opacity="${f1(op * 100) / 100}"><circle cx="298" cy="58" r="52" fill="url(#${id}moon)"/><circle cx="298" cy="58" r="15" fill="#E8EDF1"/><circle cx="293" cy="54" r="3.2" fill="#CDD5DC"/><circle cx="303" cy="63" r="2.2" fill="#CDD5DC"/><circle cx="301" cy="50" r="1.4" fill="#CDD5DC"/></g>`;
      }
      if (sunUp) s += `<circle cx="${f1(sx)}" cy="${f1(sy)}" r="${f1(56 + low * 18)}" fill="url(#${id}sun)"/><circle cx="${f1(sx)}" cy="${f1(sy)}" r="${f1(16 + low * 3)}" fill="${sunCore}"/>`;
      // Windräder auf dem hinteren Hügel
      const wslots = [[330, 196, .84], [30, 204, .78], [272, 196, .6], [92, 201, .56], [214, 195, .44], [146, 198, .42]];
      for (let i = 0; i < Math.min(turbines, wslots.length); i++) {
        const [x, y, k] = wslots[i];
        s += `<g filter="url(#${id}lt)">${turbine(x, y, k, sk, i, opt.newTurbine && i === turbines - 1)}</g>`;
      }
      s += `<path d="M0,214C60,196 110,206 170,200C240,193 300,204 360,196L360,300L0,300Z" fill="${sk.hillB}"/>`;
      s += `<path d="M0,236C70,222 130,232 190,226C260,220 310,230 360,222L360,300L0,300Z" fill="${sk.hillA}"/>`;
      // Wald im Hintergrund
      const slots = [[58, 234, .4], [304, 230, .42], [122, 231, .32], [244, 230, .33], [14, 238, .3], [350, 236, .3], [164, 228, .24], [204, 228, .24], [92, 227, .2], [274, 227, .2], [36, 229, .18], [328, 228, .18]];
      forest.slice(-slots.length).forEach((t, i) => {
        const [x, y, k] = slots[i];
        if (!SP[t.species]) return;
        const tr = treeOnly(t.species, FULL, t.seed, 0, false);
        s += `<g transform="translate(${x},${y}) scale(${k})" class="forest-tree" filter="url(#${id}lt)">${tr.svg}</g>`;
      });
    }
    s += `<path d="M0,258C80,249 140,262 180,263C232,264 290,251 360,255L360,300L0,300Z" fill="url(#${id}gr)"/>`;
    // Gras
    if (!mini) {
      const rg = rng(7); let gr = '';
      for (let k = 0; k < 26; k++) { const x = rg() * 360, y = 266 + rg() * 30; gr += `<path d="M${f1(x)},${f1(y)}l-1.5,-4M${f1(x)},${f1(y)}l0,-5M${f1(x)},${f1(y)}l1.5,-4" stroke="${sk.grass}" class="grass"/>`; }
      s += gr;
    }
    if (species && SP[species]) {
      const tr = treeOnly(species, credits, seed, wilt);
      s += `<ellipse cx="${BASE.x}" cy="${BASE.y + 2}" rx="${f1(Math.max(12, tr.halfW * .8))}" ry="${f1(Math.max(3, tr.halfW * .09))}" fill="#1b2a10" opacity=".16"/>`;
      s += `<g transform="translate(${BASE.x},${BASE.y})" filter="url(#${id}lt)"><g class="sway"${opt.slot ? ` id="${opt.slot}"` : ''}>${tr.svg}</g></g>`;
      if (wilt > 0) {
        const rl = rng(seed + 3); let lv = '';
        const n = Math.round(wilt * 24), conifer = SP[species].type === 'tiers';
        for (let k = 0; k < n; k++) {
          const x = BASE.x + (rl() - .5) * (tr.halfW * 2.2 + 30), y = BASE.y + 1 + rl() * 14, a = rl() * 180;
          lv += conifer
            ? `<path d="M${f1(x)},${f1(y)}l${f1(Math.cos(a) * 4)},${f1(Math.sin(a) * 1.5)}" stroke="${WILT[1]}" stroke-width="1"/>`
            : `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="3" ry="1.5" transform="rotate(${f1(a)} ${f1(x)} ${f1(y)})" fill="${WILT[k % 3]}"/>`;
        }
        s += lv;
      }
    } else {
      // leeres Beet mit Samen
      s += `<ellipse cx="${BASE.x}" cy="${BASE.y + 2}" rx="26" ry="5" class="bed"/><ellipse cx="${BASE.x + 2}" cy="${BASE.y - 1}" rx="4" ry="2.4" fill="#8A6442"/>`;
    }
    return `<svg viewBox="0 0 360 300" class="tree-scene" role="img" aria-label="${species && SP[species] ? 'Dein Baum' : 'Noch kein Baum gepflanzt'}">${s}</svg>`;
  }

  /* Ausgewachsener Baum als kleine Vorschau (Artauswahl) */
  function preview(id, hour) {
    const tr = treeOnly(id, FULL, 11, 0, false);
    const sk = skyAt(hour != null ? hour : nowHour()), pid = nid('pv');
    return `<svg viewBox="0 0 360 300" class="tree-preview" aria-hidden="true"><defs>${skyDefs(pid, sk)}</defs><rect width="360" height="300" fill="url(#${pid}sky)"/><ellipse cx="180" cy="266" rx="${f1(tr.halfW * .8)}" ry="8" fill="#1b2a10" opacity=".14"/><g transform="translate(180,264)" filter="url(#${pid}lt)">${tr.svg}</g></svg>`;
  }

  return { SP, FULL, STAGES, stage, scene, treeOnly, preview, skyAt, turbine };
})();
