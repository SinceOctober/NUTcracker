# User guide

**English** | [简体中文](GUIDE.zh-CN.md)

[Open the app](https://sinceoctober.github.io/NUTcracker/) and press **Play**. It opens in English, or in Chinese if that is your browser's language. Switch at the top right.

## Controls

| Control | What it does |
|---|---|
| **New draw** | Runs the sampler again with a new random seed |
| **Posterior landscape** | Snow hill, banana, funnel, wreath or two candles |
| **Chains** | One to four voices. With two or more you can hear R-hat |
| **Step size ε** | Small steps make long smooth phrases. Large steps are bold and may diverge |
| **Tempo, mode, bars** | Speed, scale and length |

## Things to listen for

1. **Snow hill, one chain.** Long round phrases that turn back at the edges.
2. **Funnel, large step size.** Blue notes where the neck is too narrow.
3. **Snow hill, four chains.** Voices start in different keys and settle together.
4. **Two candles, four chains.** Chains may stay in separate modes, and the voices then never share a key.

## On the picture

Lines are the current trajectory, white dots are accepted samples, a ring marks a landing and a blue star marks a divergence.

## Save

Switch between staff and jianpu (numbered notation), then save MIDI, MusicXML or WAV. **Save this piece** remembers the settings in this browser only.

## Deploy

### GitHub Pages (recommended)

The page is static, so Pages serves it free of charge and it never sleeps.

1. In the repository open **Settings → Pages**. Under **Build and deployment**, set **Source** to **GitHub Actions**. This is needed once, and only the owner can do it.
2. Open **Actions → test and deploy → Run workflow**, or push any commit.
3. After a minute or two the site is at `https://sinceoctober.github.io/NUTcracker/`. Add `?lang=zh` for Chinese.

If you skip step 1, the workflow passes its tests and shows a warning that the site is not deployed yet.

### Streamlit Community Cloud

1. Sign in at [share.streamlit.io](https://share.streamlit.io) with GitHub and choose **Create app**.
2. Pick this repository, branch `main`, main file `streamlit_app.py`, then **Deploy**.

Streamlit only delivers the page; the work still happens in the browser. Free apps go to sleep when nobody visits, and the first visitor then has to wake them, so Pages is the better public link.
