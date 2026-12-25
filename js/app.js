{
  globalThis.NO_PIANO = true;                                     // every sound here is synthesised
  const { $, save, store, drawStaff, drawJianpu, fmt } = Kit, { LAND, VOICES, compose } = Cracker, COL = ['#d5213c', '#12846a', '#7a3cc4', '#0f6fb8'];
  const st = Object.assign({ land: 'hill', chains: 1, le: 0, tempo: 84, mode: 'major', bars: 16, seed: 7 }, store.get('nutcracker.state', {}));
  const player = new Sound.Player(); let piece, T = 0, hl = null, view = 'staff', land = null, scoreDirty = true;
  const cv = $('c'), cx = cv.getContext('2d'); let W = 0, H = 0, D = 1;

  const drawLands = () => { $('lands').innerHTML = Object.entries(LAND).map(([k, l]) => `<button data-k="${k}" aria-pressed="${k === st.land}">${L(l.en, l.name)}</button>`).join(''); };
  $('chs').innerHTML = [1, 2, 3, 4].map(k => `<button data-k="${k}">${k}</button>`).join('');
  const ic = { leap: '<circle cx="12" cy="44" r="4"/><circle cx="28" cy="32" r="4"/><circle cx="44" cy="24" r="4"/><circle cx="60" cy="20" r="6" fill="#d5213c"/><path d="M12 44Q34 24 60 20" fill="none" stroke="#2a0820"/>', turn: '<path d="M8 46C40 46 62 40 58 22C55 8 34 10 26 20" fill="none" stroke="#d5213c" stroke-width="4"/><path d="M34 22L24 23L25 12" fill="none" stroke="#d5213c" stroke-width="4"/>', kin: '<circle cx="14" cy="34" r="4"/><circle cx="32" cy="32" r="8"/><circle cx="56" cy="28" r="13"/>', home: '<path d="M4 14C20 14 24 48 36 48S52 14 68 14" fill="none" stroke="#2a0820" stroke-width="2.5"/><circle cx="36" cy="40" r="7" fill="#d5213c"/>', div: '<path d="M36 6l5 14 15-6-7 14 14 6-15 4 5 14-13-7-9 12-3-15-15 2 11-10-11-10 15 0z" fill="#0f6fb8"/>', rh: '<path d="M4 10C26 10 40 27 68 27M4 46C26 46 40 31 68 31M4 24C26 24 40 28 68 29" fill="none" stroke="#2a0820" stroke-width="2.5"/>' };
  const LEG = [
    ['leap', 'A leapfrog step is a note', '蛙跳步是音符', 'Left and right set the pitch. The trajectory grows forwards and backwards in turn.', '小球的左右位置决定音高。正向延伸和反向延伸会交替弹出。'],
    ['turn', 'A U-turn ends the phrase', 'U-turn 是乐句收尾', 'When the path starts to double back it stops, and the landing note is held on the nearest chord tone.', '轨迹开始掉头时停下，落点拉长，靠到最近的和弦音上。'],
    ['kin', 'Kinetic energy is loudness', '动能是力度', 'The faster the ball rolls, the louder the note.', '滚得越快，弹得越响。'],
    ['home', 'Log density is harmony', '对数密度是和声', 'The closer the sample is to the mode, the closer the chord is to home. The last bar returns to the mode.', '样本离众数越近，和弦越靠近主和弦。最后一小节回到众数。'],
    ['div', 'A divergence is a blue note', '发散是蓝调音', 'When the energy error jumps and the ball is about to fly off, you hear a flat third or fifth. Try a larger step size on the funnel.', '能量误差突然变大，小球要飞出去，就弹一个降三音或降五音。把漏斗的步长调大试试。'],
    ['rh', 'R-hat is the distance between keys', 'R-hat 是调性距离', 'Each chain starts in a key of its own. Only when R-hat falls do the voices meet in one key.', '几条链各在各的调上开始。R-hat 降下来，声部才走进同一个调。']];
  const drawLegend = () => { $('legend').innerHTML = LEG.map(([k, be, bz, pe, pz]) => `<li><svg viewBox="0 0 72 56" aria-hidden="true">${ic[k]}</svg><div><b>${L(be, bz)}</b><p>${L(pe, pz)}</p></div></li>`).join(''); };

  const here = () => LAND[st.land], eps = () => here().eps * Math.pow(2, st.le);
  function build() {
    piece = compose({ land: st.land, chains: st.chains, bars: st.bars, seed: st.seed, mode: st.mode, tempo: st.tempo, eps: eps() }); T = 0; scoreDirty = true; store.set('nutcracker.state', st);
    for (const [id, v] of [['lands', st.land], ['chs', st.chains]]) for (const b of $(id).children) b.setAttribute('aria-pressed', b.dataset.k === String(v));
    $('eps').value = st.le; $('epsv').textContent = eps().toFixed(2); $('tempo').value = st.tempo; $('tempov').textContent = st.tempo; $('mode').value = st.mode; $('bars').value = st.bars;
    $('dur').textContent = fmt(piece.perf.duration); const s = piece.stats;
    drawStats(s); $('cap').textContent = L(`${here().en}: ${here().noteEn}`, `${here().name}：${here().note}`); drawScore(); seek(0);
  }
  function drawStats(s) {
    $('stats').innerHTML = [[L('Trajectories', '轨迹'), s.transitions], [L('Leapfrog steps', '蛙跳步'), s.leaps], [L('Divergences', '发散'), s.div], [L('Final R-hat', '末尾 R-hat'), st.chains > 1 && isFinite(s.rhat) ? s.rhat.toFixed(2) : L('needs 2 or more chains', '需要 2 条链以上')]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
  }
  function drawScore() { $('staff').hidden = view !== 'staff'; $('jian').hidden = view === 'staff'; hl = view === 'staff' ? drawStaff($('staff'), piece.score) : drawJianpu($('jian'), piece.score); }

  // --- landscape as a hill-shaded sugar surface ---
  function paintLand() {
    const w = Math.round(W / 2), h = Math.round(H / 2), o = document.createElement('canvas'); o.width = w; o.height = h; const x = o.getContext('2d'), im = x.createImageData(w, h), f = here().f, gr = [0, 0], z = new Float32Array(w * h); let top = -1e9;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const q = unproj(i * 2, j * 2), v = f(q, gr); z[j * w + i] = v; if (v > top) top = v; }
    for (let k = 0; k < z.length; k++) z[k] = Math.log1p(Math.max(0, top - z[k]) * 0.9);
    const A = [255, 226, 232], B = [238, 122, 166], C = [94, 20, 70], E = [52, 11, 40];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const k = j * w + i, v = z[k], dx = z[j * w + Math.min(w - 1, i + 1)] - z[j * w + Math.max(0, i - 1)], dy = z[Math.min(h - 1, j + 1) * w + i] - z[Math.max(0, j - 1) * w + i];
      const sh = Math.max(-0.32, Math.min(0.32, (dx * 0.9 + dy * 0.9) * h / 70)); let c, t;
      if (v < 1.2) { t = v / 1.2; c = A.map((a, n) => a + (B[n] - a) * t); } else if (v < 2.8) { t = (v - 1.2) / 1.6; c = B.map((a, n) => a + (C[n] - a) * t); } else { t = Math.min(1, (v - 2.8) / 2); c = C.map((a, n) => a + (E[n] - a) * t); }
      const g2 = Math.hypot(dx, dy) / 2 + 1e-5, fr = v * 2.6, d = Math.abs(fr - Math.round(fr)) / (2.6 * g2), ln = d < 0.8 && v > 0.15 ? 0.24 * (1 - d / 0.8) : 0;
      for (let n = 0; n < 3; n++) { let y = c[n] * (1 - sh * 0.9); y += (255 - y) * ln; im.data[k * 4 + n] = y; } im.data[k * 4 + 3] = 255;
    }
    x.putImageData(im, 0, 0); land = o;
  }
  function view2() { const b = here().box, m = 1.02, s = Math.min(W / (b[1] - b[0]), H / (b[3] - b[2])) / m; return { s, cx: (b[0] + b[1]) / 2, cy: (b[2] + b[3]) / 2 }; }
  let V; const unproj = (px, py) => [(px - W / 2) / V.sx + V.cx, -(py - H * 0.52) / V.s + V.cy], proj = (x, y) => [(x - V.cx) * V.sx + W / 2, -(y - V.cy) * V.s + H * 0.52];
  function resize() { W = cv.clientWidth; H = cv.clientHeight; D = Math.min(2, devicePixelRatio || 1); cv.width = W * D; cv.height = H * D; V = view2(); const b = here().box; V.sx = Math.min(W / (b[1] - b[0]) * 0.92, V.s * 1.9); paintLand(); draw(); }

  // --- playback picture ---
  let evT = [];
  function draw() {
    if (!land || !piece) return; cx.setTransform(D, 0, 0, D, 0, 0); cx.imageSmoothingEnabled = true; cx.drawImage(land, 0, 0, W, H);
    const labels = [];
    piece.events.forEach((ev, c) => {
      const col = COL[c]; let k = -1; while (k + 1 < ev.length && piece.timeOf(ev[k + 1].t) <= T + 1e-6) k++;
      for (let i = 0; i <= k; i++) if (ev[i].kind === 'land') { const [x, y] = proj(ev[i].x, ev[i].y); cx.fillStyle = '#3d0e2e55'; cx.beginPath(); cx.arc(x + 1.5, y + 2, 4.2, 0, 7); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(x, y, 4, 0, 7); cx.fill(); cx.strokeStyle = col; cx.lineWidth = 1.6; cx.stroke(); }
      const cur = k >= 0 ? ev[k] : null, traj = cur ? cur.traj : 0, home0 = piece.starts[c];
      for (let q = Math.max(0, (traj ?? ev[ev.length - 2].traj) - 3); q <= (traj ?? 1e9); q++) {
        const pts = ev.slice(0, k + 1).filter(e => e.traj === q && (e.kind === 'leap' || e.kind === 'blue')); if (!pts.length) continue;
        const pl = ev.filter(e => e.kind === 'land' && e.traj === q - 1)[0] || home0, fw = [pl], bw = [pl]; for (const p of pts) (p.dir > 0 ? fw : bw).push(p);
        const al = q === traj ? 1 : 0.35; cx.globalAlpha = al; cx.lineWidth = q === traj ? 3 : 1.6; cx.strokeStyle = col; cx.lineJoin = 'round';
        for (const s of [fw, bw]) if (s.length > 1) { cx.beginPath(); s.forEach((p, i) => { const [x, y] = proj(p.x, p.y); i ? cx.lineTo(x, y) : cx.moveTo(x, y); }); cx.stroke(); }
        for (const p of pts) { const [x, y] = proj(p.x, p.y); if (p.kind === 'blue') star(x, y, 11); else { cx.fillStyle = col; cx.beginPath(); cx.arc(x, y, q === traj ? 4 : 2.5, 0, 7); cx.fill(); } }
        cx.globalAlpha = 1;
      }
      // ball hops from event to event
      const a = cur || { ...home0, t: 0 }, b = ev[k + 1] || a, ta = piece.timeOf(cur ? a.t : 0), tb = b === a ? ta + 1 : piece.timeOf(b.t), hold = Math.max(ta, tb - 0.32), u = Math.max(0, Math.min(1, (T - hold) / Math.max(0.01, tb - hold)));
      const [ax, ay] = proj(a.x, a.y), [bx, by] = proj(b.x, b.y), e2 = u * u * (3 - 2 * u), x = ax + (bx - ax) * e2, y = ay + (by - ay) * e2, hop = Math.sin(Math.PI * u) * Math.min(46, 10 + Math.hypot(bx - ax, by - ay) * 0.18), R = 11;
      const cl = v => Math.max(R, v), X = Math.min(W - R, cl(x)), Y = Math.min(H - R, cl(y));
      cx.fillStyle = '#2a082066'; cx.beginPath(); cx.ellipse(X + 4 + hop * 0.2, Y + 6 + hop * 0.1, R, R * 0.6, 0, 0, 7); cx.fill();
      const gd = cx.createRadialGradient(X - 4, Y - hop - 5, 1, X, Y - hop, R * 1.25); gd.addColorStop(0, '#fff'); gd.addColorStop(0.35, col); gd.addColorStop(1, '#2a0820'); cx.fillStyle = gd; cx.beginPath(); cx.arc(X, Y - hop, R, 0, 7); cx.fill();
      if (cur && cur.kind === 'land' && T - ta < 1.1) { const [lx, ly] = proj(cur.x, cur.y); const r = 14 + (T - ta) * 46; cx.globalAlpha = Math.max(0, 1 - (T - ta) / 1.1); cx.strokeStyle = '#fff'; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(lx, ly, r, 0, 7); cx.stroke(); cx.globalAlpha = 1; if (cur.turned) labels.push([lx, ly - 24, 'U-turn']); }
      if (cur && cur.kind === 'blue') { const [lx, ly] = proj(cur.x, cur.y); labels.push([lx, ly - 20, L('Divergence', '发散')]); }
      if (c === 0) caption(cur);
    });
    cx.font = '700 15px "Noto Sans SC",sans-serif'; cx.textAlign = 'center'; for (const [x, y, s] of labels) { const X = Math.max(40, Math.min(W - 40, x)), Y = Math.max(20, Math.min(H - 10, y)); cx.lineWidth = 4; cx.strokeStyle = '#3d0e2e'; cx.strokeText(s, X, Y); cx.fillStyle = '#fff'; cx.fillText(s, X, Y); }
  }
  function star(x, y, r) { cx.fillStyle = '#0f6fb8'; cx.strokeStyle = '#fff'; cx.lineWidth = 1.5; cx.beginPath(); for (let i = 0; i < 14; i++) { const a = i * Math.PI / 7, q = i % 2 ? r * 0.5 : r; cx.lineTo(x + q * Math.cos(a), y + q * Math.sin(a)); } cx.closePath(); cx.fill(); cx.stroke(); }
  let lastCap = null; function caption(e) {
    if (e === lastCap || !e) return; lastCap = e; const ch = [...piece.chords].reverse().find(c => c.t <= e.t), rh = [...piece.rhats].reverse().find(r => r.t <= e.t);
const n = e.traj + 1, R = rh ? rh.v.toFixed(2) : '';
    let s = e.kind === 'home' ? L('Back at the mode, on the home chord', '回到众数，落在主和弦') : e.kind === 'land' ? L(`Trajectory ${n}: ${e.leaps} leapfrog ${e.leaps > 1 ? 'steps' : 'step'}, ${e.div ? 'stopped by a divergence' : e.turned ? 'stopped by a U-turn' : 'reached full depth'}`, `第 ${n} 条轨迹：${e.leaps} 步蛙跳，${e.div ? '发散中止' : e.turned ? '掉头停下' : '到达最大深度'}`) : L(`Trajectory ${n}, step ${e.i + 1}, going ${e.dir > 0 ? 'forwards' : 'backwards'}`, `第 ${n} 条轨迹，${e.dir > 0 ? '正向' : '反向'}第 ${e.i + 1} 步`);
    s += L(`. Chord ${ch.sym}`, `　和弦 ${ch.sym}`) + (rh ? L(`, R-hat ${R}`, `　R-hat ${R}`) : ''); $('cap').textContent = s;
  }
  function seek(t) { T = t; $('now').textContent = fmt(t); $('seek').value = Math.round(1000 * t / piece.perf.duration); const six = (() => { let lo = 0, hi = st.bars * 16; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; piece.timeOf(m) <= t ? lo = m : hi = m; } return lo; })(); hl && hl(player.playing || t > 0 ? six : -1); draw(); }

  const btn = () => { $('play').textContent = player.playing ? L('Pause', '暂停') : L('Play', '播放'); };
  async function toggle() {
    if (player.playing) { player.stop(); btn(); return; }
    if (T >= piece.perf.duration - 0.2) T = 0; $('play').textContent = L('Loading', '准备中');
    try { await player.play(piece.perf, T, seek, () => { btn(); seek(0); }); } catch (e) { $('msg').textContent = L('The browser could not start the sound: ', '浏览器没能打开声音：') + e.message; } btn();
  }
  const change = async (fn, land2) => { const was = player.playing; player.stop(); fn(); build(); if (land2) resize(); if (was) toggle(); else btn(); };
  $('play').onclick = toggle; $('again').onclick = () => change(() => { st.seed = 1 + Math.floor(Math.random() * 99999); });
  $('lands').onclick = e => { const k = e.target.dataset.k; if (k) change(() => { st.land = k; st.le = 0; }, true); };
  $('chs').onclick = e => { const k = e.target.dataset.k; if (k) change(() => { st.chains = +k; }); };
  $('eps').oninput = e => { st.le = +e.target.value; $('epsv').textContent = eps().toFixed(2); }; $('eps').onchange = () => change(() => { });
  $('tempo').oninput = e => { $('tempov').textContent = e.target.value; }; $('tempo').onchange = e => change(() => { st.tempo = +e.target.value; });
  $('mode').onchange = e => change(() => { st.mode = e.target.value; }); $('bars').onchange = e => change(() => { st.bars = +e.target.value; });
  $('seek').oninput = e => { const t = e.target.value / 1000 * piece.perf.duration, was = player.playing; player.stop(); seek(t); if (was) toggle(); else btn(); };
  $('tabs').onclick = e => { const v = e.target.dataset.v; if (!v) return; view = v; for (const b of $('tabs').children) b.setAttribute('aria-pressed', b.dataset.v === v); drawScore(); seek(T); };
  const name = () => `NUTcracker-${st.land}-${st.seed}`;
  $('exp').onclick = async e => {
    const x = e.target.dataset.x, m = $('msg'); if (!x) return;
    try {
      if (x === 'keep') { const a = store.get('nutcracker.saved', []); a.unshift({ ...st }); store.set('nutcracker.saved', a.slice(0, 24)); list(); m.textContent = L('Saved in this browser. Click its name below to bring it back.', '已保存在这个浏览器里，点下面的名字就能取回。'); return; }
      m.textContent = x === 'wav' ? L('Rendering audio', '正在渲染音频') : L('Exporting', '正在导出');
      if (x === 'mid') await save(name() + '.mid', Score.toMIDI(piece.perf, st.tempo), 'audio/midi');
      if (x === 'xml') await save(name() + '.musicxml', Score.toMusicXML(piece.score), 'application/vnd.recordare.musicxml+xml');
      if (x === 'wav') await save(name() + '.wav', Score.wavBytes(await player.render(piece.perf)), 'audio/wav');
      m.textContent = L('Exported.', '已导出。');
    } catch (err) { m.textContent = L('Nothing was saved: ', '没有保存：') + (err.message || err.code || err); }
  };
  function list() { $('saved').innerHTML = store.get('nutcracker.saved', []).map((s, i) => `<span><button data-i="${i}">${LAND[s.land] ? L(LAND[s.land].en, LAND[s.land].name) : ''} ${Number(s.seed)}</button><button data-d="${i}" aria-label="${L('Delete', '删除')}">×</button></span>`).join(''); }
  $('saved').onclick = e => { const a = store.get('nutcracker.saved', []), { i, d } = e.target.dataset; if (d) { a.splice(+d, 1); store.set('nutcracker.saved', a); list(); } else if (i) change(() => Object.assign(st, a[+i]), true); };
  addEventListener('keydown', e => { if (e.code === 'Space' && !/BUTTON|INPUT|SELECT/.test(e.target.tagName)) { e.preventDefault(); toggle(); } });
  Lang.start(() => { drawLands(); drawLegend(); drawStats(piece.stats); list(); btn(); $('msg').textContent = ''; lastCap = null; if (T > 0) draw(); else $('cap').textContent = L(`${here().en}: ${here().noteEn}`, `${here().name}：${here().note}`); });
  drawLands(); drawLegend(); build(); resize(); list(); let rw = 0; new ResizeObserver(() => { if (Math.abs(cv.clientWidth - W) > 1 || cv.clientHeight !== H) { resize(); clearTimeout(rw); rw = setTimeout(() => { drawScore(); seek(T); }, 250); } }).observe(cv);
  globalThis.__nut = { seek, get piece() { return piece; }, player, st };
}
