// node test/test.js
const assert = require('assert'), N = require('../js/nuts.js'), C = require('../js/cracker.js'), S = require('../js/score.js');
for (const [k, L] of Object.entries(C.LAND)) {                      // gradients against finite differences
  for (let i = 0; i < 50; i++) { const r = N.RNG(i + 1), q = [r.n(), r.n()], g = [0, 0], t = [0, 0]; L.f(q, g); for (const d of [0, 1]) { const a = q.slice(), b = q.slice(), h = 1e-5; a[d] += h; b[d] -= h; const fd = (L.f(a, t) - L.f(b, t)) / (2 * h); assert(Math.abs(fd - g[d]) < 1e-3 * (1 + Math.abs(fd)), k + ' gradient'); } }
}
{ // the sampler recovers the moments of the correlated Gaussian (sd 1.15, 1; correlation 0.75)
  const ch = [1, 2, 3, 4].map(s => N.sample(C.LAND.hill.f, [s - 2, 1], { seed: s, warmup: 500, draws: 5000 }).draws), x = ch.flat(), m = f => x.reduce((a, q) => a + f(q), 0) / x.length;
  assert(Math.abs(m(q => q[0])) < 0.06); assert(Math.abs(Math.sqrt(m(q => q[0] ** 2)) - 1.15) < 0.05); assert(Math.abs(m(q => q[0] * q[1]) / 1.15 - 0.75) < 0.05);
  assert(N.rhatEss(ch.map(c => c.map(q => q[0]))).rhat < 1.01);
}
for (const land in C.LAND) for (const chains of [1, 4]) for (const seed of [1, 2, 3]) { // every voice fills every bar exactly
  const r = C.compose({ land, chains, seed }); for (const p of r.score.parts) { let e = 0; for (const n of p.notes) { assert.equal(n.t, e); e = n.t + n.d; } assert.equal(e, 256); }
  assert.deepEqual(C.compose({ land, chains, seed }).score, r.score); assert(S.toMusicXML(r.score).includes('</score-partwise>'));
}
console.log('ok');
