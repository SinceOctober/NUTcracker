# NUTcracker

**English** | [简体中文](README.zh-CN.md)

Hear the No-U-Turn Sampler. A ball rolls over a posterior landscape, and every step it takes plays a note.

**[Open the app](https://sinceoctober.github.io/NUTcracker/)** | [User guide](docs/GUIDE.md) | Sister project: [Kind of Bayes](https://github.com/SinceOctober/Kind-of-Bayes)

| The sampler | The music |
|---|---|
| Leapfrog step | Note; left and right set the pitch |
| U-turn | End of a phrase, held on the nearest chord tone |
| Kinetic energy | Loudness |
| Log density | Harmony; the closer to the mode, the closer to home |
| Divergence | Blue note |
| Chain | Voice: celesta, harp, pizzicato, glass harp |
| R-hat | Distance between the voices' keys |

NUTS doubles its trajectory: 1, 2, 4, 8 steps. 2ᵏ − 1 leapfrog steps plus one landing note make 2ᵏ notes, which fills a bar of duple metre. The beat comes with the algorithm.

## Run it yourself

Open `index.html`. There is nothing to install or build. Or run it as a Streamlit app:

```bash
pip install -r requirements.txt
streamlit run streamlit_app.py
```

To put your own copy online, see [Deploy](docs/GUIDE.md#deploy) in the guide. `node test/test.js` checks gradients, sampler moments and that every bar is full.

## Honest notes

- A divergence here is an energy error above 8. Stan's default is 1000. The stricter limit is a musical choice, so that you can hear it.
- R-hat comes from a handful of draws and is noisy. It steers the harmony and proves nothing about convergence.

## Credits

Code: [MIT](LICENSE). Staff notation: [abcjs](https://www.abcjs.net), MIT.
