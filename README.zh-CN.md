# NUTcracker 胡桃夹子

[English](README.md) | **简体中文**

听见 NUTS 采样器。小球在后验地形上滚动，每走一步就弹一个音。

**[打开网页应用](https://sinceoctober.github.io/NUTcracker/?lang=zh)** | [使用说明书](docs/GUIDE.zh-CN.md) | 姊妹项目：[Kind of Bayes](https://github.com/SinceOctober/Kind-of-Bayes/blob/main/README.zh-CN.md)

| 采样器 | 音乐 |
|---|---|
| 蛙跳步 | 音符，左右位置决定音高 |
| U-turn 掉头 | 乐句收尾，停在最近的和弦音上 |
| 动能 | 力度 |
| 对数密度 | 和声，离众数越近，越靠近主和弦 |
| 发散 | 蓝调音 |
| 链 | 声部：钢片琴、竖琴、拨弦、玻璃琴 |
| R-hat | 声部之间的调性距离 |

NUTS 每次把轨迹翻倍：1、2、4、8 步。2ᵏ − 1 步蛙跳加 1 个落点等于 2ᵏ 个音，刚好填满一个二拍子的小节。节拍是算法自带的。

## 在自己电脑上运行

直接打开 `index.html`，不用安装或构建。也可以用 Streamlit：

```bash
pip install -r requirements.txt
streamlit run streamlit_app.py
```

想部署自己的一份，看说明书里的[部署](docs/GUIDE.zh-CN.md#部署)。`node test/test.js` 会检查梯度、采样器的矩，以及每个小节是否完整。

## 如实说明

- 这里能量误差超过 8 就算发散，Stan 默认是 1000。更严格是音乐上的选择，为的是让你听得到。
- R-hat 只用了很少的样本，波动较大。它在这里控制和声，不能证明收敛。

## 致谢

代码采用 [MIT](LICENSE) 许可证。五线谱由 [abcjs](https://www.abcjs.net)（MIT）绘制。
