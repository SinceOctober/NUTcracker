# NUTcracker 胡桃夹子

**The No-U-Turn Sampler, played on a celesta.** 采样过程本身就是音乐。

A ball rolls over a posterior landscape. Every leapfrog step is a note. Open `index.html`; there is nothing to install or build.

![The stage](docs/stage.jpg)

小球在后验地形上滚动，每一步蛙跳弹一个音。直接打开 `index.html` 就能用，不需要安装或构建。

| Sampler 采样器 | Music 音乐 |
|---|---|
| leapfrog step 蛙跳步 | note 音符：横坐标决定音高 |
| U-turn 掉头 | phrase ending 乐句收尾：落点拉长，靠到最近的和弦音 |
| kinetic energy 动能 | loudness 力度 |
| log density of the current sample 当前样本的对数密度 | harmony 和声：离众数越近，越靠近主和弦 |
| divergence 发散 | blue note 蓝调音 |
| chain 链 | voice 声部：钢片琴、竖琴、拨弦、玻璃琴 |
| R-hat | distance between the voices' keys 声部之间的调性距离 |

NUTS doubles its trajectory: 1, 2, 4, 8 steps. 2ᵏ − 1 leapfrog steps plus one landing note make 2ᵏ notes, which fills a bar of duple metre. The metre comes from the algorithm.

NUTS 每次把轨迹翻倍。2ᵏ − 1 步蛙跳加 1 个落点等于 2ᵏ 个音，刚好填满二拍子的小节。节拍来自算法本身。

## Files

- `js/nuts.js`: multinomial NUTS with the generalised U-turn criterion, dual averaging, mass-matrix adaptation, split R-hat and ESS
- `js/cracker.js`: the five landscapes and the mapping from sampler to score
- `js/score.js`, `js/jianpu.js`: ABC, MusicXML, MIDI and numbered notation (简谱)
- `js/audio.js`: synthesised instruments and WAV rendering
- `test/test.js`: `node test/test.js` checks gradients, sampler moments and that every bar is full

## Honest notes

- A divergence here means an energy error above 8. Stan's default is 1000. The stricter limit is a musical choice, so that you can hear it.
- R-hat is computed from a handful of draws and is noisy. It steers the harmony and proves nothing about convergence.

## Publish on GitHub Pages

Push this folder to a repository, then choose Settings → Pages → Deploy from a branch → `main` / root.

## Licence

MIT. Staff notation is drawn by [abcjs](https://www.abcjs.net) (MIT, `js/vendor`).
