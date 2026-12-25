/* cracker.js: turns the inner workings of NUTS into a score.
 *   leapfrog step -> note            position x -> pitch          kinetic energy -> loudness
 *   U-turn        -> phrase end       log density -> harmony       divergence     -> blue note
 *   chain         -> voice            R-hat -> how far apart the voices' keys are
 * NUTS doubles its trajectory (1, 2, 4, 8 ...). 2^k - 1 leapfrog steps plus one landing note is 2^k notes,
 * so a trajectory fills a bar of duple metre exactly.
 */
(function (g) {
  'use strict';
  const N = g.NUTS || require('./nuts.js'), S = g.Score || require('./score.js');
  const DIVERGE = 8;   // energy error that counts as a divergence. Stan uses 1000; a toy this small needs a stricter ear.
  const sq = x => x * x;
  const LAND = {
    hill: { en: 'Snow hill', name: '雪丘', noteEn: 'A correlated Gaussian. The gentlest one, with long round phrases.', note: '相关的二维高斯。最温和，句子长而圆。', box: [-3.6, 3.6, -3, 3], eps: 0.34, ex: 0, ey: 0,
      f(q, gr) { const r = 0.75, s = 1 / (1 - r * r), a = q[0] / 1.15, b = q[1]; gr[0] = -s * (a - r * b) / 1.15; gr[1] = -s * (b - r * a); return -0.5 * s * (a * a - 2 * r * a * b + b * b); }, init: [[-2.6, -2.2], [2.8, 1.6], [-1, 2.4], [1.6, -2.4]] },
    banana: { en: 'Banana', name: '香蕉', noteEn: 'A curved valley. The tune glides along the floor and swings up the side.', note: '弯曲的山谷。旋律沿着谷底滑行，再甩上去。', box: [-3.4, 3.4, -2.2, 6.2], eps: 0.19,
      f(q, gr) { const a = q[0] / 1.25, u = q[1] - 0.62 * q[0] * q[0], s = 0.42; gr[0] = -a / 1.25 + u / (s * s) * 1.24 * q[0]; gr[1] = -u / (s * s); return -0.5 * a * a - 0.5 * sq(u / s); }, init: [[-2.6, 4.6], [2.6, 5], [0.2, 0.6], [1.8, 1.2]] },
    funnel: { en: 'Funnel', name: '漏斗', noteEn: 'Neal’s funnel. The neck is too narrow, so it diverges easily and has the most blue notes.', note: 'Neal 漏斗。颈部太窄，容易发散，蓝调音最多。', box: [-6, 6, -6.4, 5.4], eps: 0.42,
      f(q, gr) { const v = q[1], e = Math.exp(-v), x = q[0]; gr[0] = -x * e; gr[1] = -v / 6.25 - 0.5 + 0.5 * x * x * e; return -v * v / 12.5 - 0.5 * v - 0.5 * x * x * e; }, init: [[1.6, 2.6], [-2, 3], [0.6, 0], [3.4, 3.6]] },
    wreath: { en: 'Wreath', name: '花环', noteEn: 'A ring. There is no single home, so the harmony keeps circling.', note: '环形后验。没有家，和声一直绕圈。', box: [-3.4, 3.4, -2.9, 2.9], eps: 0.17,
      f(q, gr) { const r = Math.hypot(q[0], q[1]) + 1e-9, d = (r - 2) / 0.22; gr[0] = -d / 0.22 * q[0] / r; gr[1] = -d / 0.22 * q[1] / r; return -0.5 * d * d; }, init: [[-2, 0.4], [2.1, 0], [0, 2], [0.3, -2.1]] },
    candles: { en: 'Two candles', name: '两支蜡烛', noteEn: 'Two modes. Chains get stuck, each in its own, so R-hat stays high and the voices never share a key.', note: '双峰。链被困在各自的峰里，R-hat 降不下来，声部就一直不同调。', box: [-4, 4, -2.9, 2.9], eps: 0.26,
      f(q, gr) { const s = 0.62, L = [-0.5 * (sq((q[0] + 2) / s) + sq(q[1] / 1.0)), -0.5 * (sq((q[0] - 2) / s) + sq(q[1] / 1.0))], l = N.lae(L[0], L[1]), w = Math.exp(L[0] - l); gr[0] = -(w * (q[0] + 2) + (1 - w) * (q[0] - 2)) / (s * s); gr[1] = -q[1]; return l; }, init: [[-2.2, 1], [2.3, -1.4], [-1.6, -1.8], [1.8, 1.6]] },
  };
  const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], lydian: [0, 2, 4, 6, 7, 9, 11], dorian: [0, 2, 3, 5, 7, 9, 10], minor: [0, 2, 3, 5, 7, 8, 10] };
  // Degrees ordered by distance from home. The log-density gap of the current sample picks one.
  const PATH = { major: [0, 5, 3, 1, 2, 4], lydian: [0, 1, 5, 2, 6, 4], dorian: [0, 3, 6, 2, 4, 1], minor: [0, 5, 3, 2, 6, 4] };
  const VOICES = [{ inst: 'celesta', name: 'Celesta', lo: 72, clef: 'treble', prog: 8, gain: 1 }, { inst: 'harp', name: 'Harp', lo: 57, clef: 'treble', prog: 46, gain: 0.8 }, { inst: 'pizz', name: 'Pizzicato', lo: 45, clef: 'bass', prog: 45, gain: 0.8 }, { inst: 'glass', name: 'Glass harp', lo: 64, clef: 'treble', prog: 92, gain: 0.6 }];
  const OFFS = [0, 6, 1, -3];
  const chordOf = (deg, scale, pc) => { const at = k => scale[k % 7] + 12 * Math.floor(k / 7); const r = at(deg), ivs = [0, at(deg + 2) - r, at(deg + 4) - r, at(deg + 6) - r]; const k = ivs.slice(1).join(); const kind = { '4,7,11': 'maj7', '3,7,10': 'm7', '4,7,10': '7', '3,6,10': 'm7b5' }[k] || 'maj'; return { root: S.mod(pc + r, 12), ivs, kind }; };
  const SUF = { maj7: 'maj7', m7: 'm7', '7': '7', m7b5: 'm7b5', maj: '' };

  function compose(opt) {
    const { land = 'hill', chains = 1, bars = 16, seed = 1, mode = 'major', pc = 3, tempo = 88, eps, maxDepth = 5 } = opt;
    const L = LAND[land], scale = SCALES[mode], total = bars * 16, last = total - 16, im = new Float64Array([1, 1]), e = eps || L.eps;
    // highest density on a grid, to measure how far a sample is from home
    let top = -Infinity; { const gr = [0, 0]; for (let i = 0; i <= 60; i++) for (let j = 0; j <= 60; j++) top = Math.max(top, L.f([L.box[0] + (L.box[1] - L.box[0]) * i / 60, L.box[2] + (L.box[3] - L.box[2]) * j / 60], gr)); }
    const st = []; for (let c = 0; c < chains; c++) { const rng = N.RNG(seed * 97 + c * 1013 + 5); st.push({ rng, z: N.init(L.f, L.init[c]), t: 0, xs: [], ys: [], notes: [], ev: [], n: 0 }); }
    const chords = [], rhats = []; let rhat = NaN, div = 0, leaps = 0, trans = 0;
    const spread = () => { if (chains < 2) return 0; if (!isFinite(rhat)) return 1; return Math.max(0, Math.min(1, (rhat - 1.3) / 0.9)); };
    const degOf = lp => { const u = 1 - Math.exp(-Math.max(0, top - lp)); return PATH[mode][Math.min(5, Math.floor(u * 6))]; };
    const pushChord = (t, deg) => { const c = chordOf(deg, scale, pc), p = chords[chords.length - 1]; if (p && p.deg === deg) return; chords.push({ t, d: 0, deg, ...c }); };
    while (st.some(s => s.t < last)) {
      const ci = st.reduce((b, s, i) => s.t < st[b].t ? i : b, 0), s = st[ci];
      const path = [], from = s.z; const r = N.transition(L.f, s.z, e, im, s.rng, maxDepth, (y, dir, dv, dH) => path.push({ x: y.q[0], y: y.q[1], dir, dv, k: 0.5 * (y.p[0] ** 2 + y.p[1] ** 2) }), DIVERGE);
      trans++; leaps += r.leaps; if (r.div) div++;
      s.xs.push(r.z.q[0]); s.ys.push(r.z.q[1]);
      const len = Math.min(...st.map(q => q.xs.length)); if (chains > 1 && len >= 6) { const k = Math.floor(len / 3); rhat = Math.max(N.rhatEss(st.map(q => q.xs.slice(k, len))).rhat, N.rhatEss(st.map(q => q.ys.slice(k, len))).rhat); if (!isFinite(rhat)) rhat = 9; rhat = rhats.length ? 0.6 * rhats[rhats.length - 1].v + 0.4 * rhat : rhat; rhats.push({ t: s.t, v: rhat }); }
      const n = path.length, slots = Math.max(4, 2 ** Math.ceil(Math.log2(n + 1))), unit = Math.max(1, Math.min(2, 16 / slots)), room = last - s.t;
      const used = Math.min(room, slots * unit), key = Math.round(OFFS[ci] * spread()), V = VOICES[ci];
      if (ci === 0) pushChord(s.t, degOf(from.lp));
      const ch = chordOf(chords.length ? [...chords].reverse().find(c => c.t <= s.t)?.deg ?? 0 : 0, scale, pc), tones = ch.ivs.map(i => S.mod(ch.root + i, 12));
      const pitch = x => { const u = Math.max(0, Math.min(0.999, (x - L.box[0]) / (L.box[1] - L.box[0]))), k = Math.floor(u * 19); return V.lo - 5 + pc % 12 + scale[k % 7] + 12 * Math.floor(k / 7) - 7 + (pc > 6 ? -12 : 0); };
      const snap = m => { let b = m, bd = 99; for (let q = m - 6; q <= m + 6; q++) if (tones.includes(S.mod(q, 12)) && Math.abs(q - m) < bd) { bd = Math.abs(q - m); b = q; } return b; };
      let pos = 0; const put = (d, m, v, info) => { d = Math.min(d, used - pos); if (d <= 0) return; s.notes.push({ t: s.t + pos, d, p: [m + key], v }); s.ev.push({ t: s.t + pos, d, chain: ci, m: m + key, ...info }); pos += d; };
      let prev = null; path.forEach((pt, i) => { if (pos >= used - unit) return; let m = pitch(pt.x), blue = false; if (pt.dv) { blue = true; m = S.mod(m - pc, 12) > 4 ? m - S.mod(m - pc, 12) + 6 : m - S.mod(m - pc, 12) + 3; } else if (i % 4 === 0) m = snap(m); if (m === prev && !blue) m += scale.includes(S.mod(m + 2 - pc, 12)) ? 2 : 1; prev = m; put(unit, m, 0.34 + 0.4 * Math.min(1, pt.k / 4) + (i % 4 === 0 ? 0.08 : 0), { kind: blue ? 'blue' : 'leap', x: pt.x, y: pt.y, dir: pt.dir, i, traj: s.n }); });
      put(used - pos, snap(pitch(r.z.q[0])), 0.55, { kind: 'land', x: r.z.q[0], y: r.z.q[1], traj: s.n, turned: r.turned, div: r.div, leaps: r.leaps, depth: r.depth });
      s.start = s.start || { x: L.init[ci][0], y: L.init[ci][1] };
      s.t += used; s.n++; s.z = r.z;
    }
    // last bar: every voice comes home to the mode
    pushChord(last, 0); const home = chordOf(0, scale, pc);
    st.forEach((s, ci) => { const V = VOICES[ci], lastN = s.notes[s.notes.length - 1]; let b = null; for (let q = V.lo - 8; q < V.lo + 28; q++) if ([0, home.ivs[1], 7][ci % 3] === S.mod(q - pc, 12) && (b === null || Math.abs(q - lastN.p[0]) < Math.abs(b - lastN.p[0]))) b = q; s.notes.push({ t: last, d: 16, p: [b], v: 0.5 }); s.ev.push({ t: last, d: 16, chain: ci, kind: 'home', m: b, x: s.z.q[0], y: s.z.q[1] }); });
    chords.forEach((c, i) => { c.d = (i + 1 < chords.length ? chords[i + 1].t : total) - c.t; });
    const fif = S.keyFifths({ pc, mode }); chords.forEach(c => { c.sym = S.pcName(c.root, fif) + SUF[c.kind]; });
    // harp accompaniment under chain 1, restruck every bar
    const lh = []; for (let b = 0; b < bars; b++) for (const c of chords) { const a = Math.max(c.t, b * 16), z = Math.min(c.t + c.d, (b + 1) * 16); if (z <= a) continue; const r = 36 + S.mod(c.root - 0, 12) + (S.mod(c.root, 12) < 4 ? 12 : 0), full = [r, r + 7, r + 12 + c.ivs[1]]; if (z - a >= 16 && a !== last) { [0, 1, 2].forEach(i => lh.push({ t: a + i * 2, d: i === 2 ? z - a - 4 : 2, p: [full[i]], v: 0.42 })); } else lh.push({ t: a, d: z - a, p: full, v: 0.42 }); }
    const parts = [{ id: 'RH', name: VOICES[0].name, clef: 'treble', notes: st[0].notes }, { id: 'LH', name: 'Harp', clef: 'bass', notes: lh }];
    for (let c = 1; c < chains; c++) parts.push({ id: 'C' + (c + 1), name: VOICES[c].name, clef: VOICES[c].clef, notes: st[c].notes });
    const score = { title: `NUTcracker: ${L.en}, seed ${seed}`, composer: 'No-U-Turn Sampler', software: 'NUTcracker', key: { pc, mode }, beats: 4, tempo, swing: 0.5, bars, chords, parts };
    const sp = 15 / tempo, hum = N.RNG(seed + 9), slow = t => { const x = Math.max(0, t - last + 8); return t * sp + x * x * sp * 0.018; };
    const conv = (ns, ped) => ns.flatMap(n => n.p.map((p, i) => ({ on: slow(n.t) + i * 0.018 + hum.u() * 0.006, off: slow(n.t + n.d), ped: slow(n.t + Math.max(n.d, ped)), p, v: n.v })));
    const tracks = st.map((s, c) => ({ name: VOICES[c].name, inst: VOICES[c].inst, channel: c, program: VOICES[c].prog, gain: VOICES[c].gain, notes: conv(s.notes, 4) }));
    tracks.push({ name: 'harp', inst: 'harp', channel: 5, program: 46, gain: 0.75, notes: conv(lh, 8) });
    return { score, perf: { tracks, duration: slow(total) }, events: st.map(s => s.ev), starts: st.map((s, i) => ({ x: L.init[i][0], y: L.init[i][1] })), rhats, stats: { transitions: trans, leaps, div, rhat }, timeOf: slow, chords };
  }
  const Cracker = { LAND, SCALES, VOICES, compose };
  g.Cracker = Cracker; if (typeof module !== 'undefined') module.exports = Cracker;
})(globalThis);
