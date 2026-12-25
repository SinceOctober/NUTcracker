# 使用说明书

[English](GUIDE.md) | **简体中文**

[打开网页应用](https://sinceoctober.github.io/NUTcracker/?lang=zh)，点**播放**。浏览器语言是中文就显示中文，否则显示英文，右上角可以切换。

## 控件

| 控件 | 作用 |
|---|---|
| **换一次抽样** | 换一个随机种子重新采样 |
| **后验地形** | 雪丘、香蕉、漏斗、花环、两支蜡烛 |
| **链的条数** | 一到四个声部。两条以上才听得到 R-hat |
| **步长 ε** | 小步长句子又长又顺，大步长更大胆，也更容易发散 |
| **速度、调式、长度** | 快慢、音阶和小节数 |

## 可以听听这些

1. **雪丘，一条链**：句子长而圆，到了边缘就掉头。
2. **漏斗，调大步长**：颈部太窄的地方会冒出蓝调音。
3. **雪丘，四条链**：声部从不同的调开始，慢慢走到一起。
4. **两支蜡烛，四条链**：链可能一直困在各自的峰里，声部就始终不同调。

## 画面怎么看

线是当前的轨迹，白点是接受的样本，圆环表示落点，蓝色星形表示发散。

## 保存

可以在五线谱和简谱之间切换，再导出 MIDI、MusicXML 或 WAV。**保存这一段**只把设置记在当前浏览器里。

## 部署

### GitHub Pages（推荐）

这是纯静态网页，用 Pages 免费，而且不会休眠。

1. 打开仓库的 **Settings → Pages**，在 **Build and deployment** 下把 **Source** 选成 **GitHub Actions**。只需要做一次，而且只有仓库主人能做。
2. 打开 **Actions → test and deploy → Run workflow**，或者随便推送一次提交。
3. 等一两分钟，网址就是 `https://sinceoctober.github.io/NUTcracker/`。加上 `?lang=zh` 直接进中文。

如果漏了第 1 步，流程仍会跑完测试，并给出“网站尚未部署”的警告。

### Streamlit Community Cloud

1. 用 GitHub 登录 [share.streamlit.io](https://share.streamlit.io)，点 **Create app**。
2. 选这个仓库、`main` 分支，主文件填 `streamlit_app.py`，再点 **Deploy**。

Streamlit 只负责把网页送到浏览器，计算仍在浏览器里完成。免费应用没人访问时会休眠，下一位访客要先唤醒它，所以对外链接建议用 Pages。
