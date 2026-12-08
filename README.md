# Cal AI Food Calorie Recognition Software Inaccuracies Investigation

Final portfolio for PHIL337-01 (Ethics and Artificial Intelligence, Professor Whaley, SDSU) by Jake Recharte.
Plain HTML, CSS and JavaScript: no framework, no build step, no tracking. Insanely Vibe coded.

## Preview

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. Opening `index.html` directly works for reading, but the
interactive parts need a server because they load `data/site-data.json`.

## Files

| Path | What it is |
|---|---|
| `index.html` | The whole essay, so it reads with JavaScript off |
| `styles.css`, `app.js` | Design and the five interactions |
| `data/site-data.json` | Test results, pipeline chart, sources |
| `images/`, `fonts/` | Screenshots and self-hosted fonts (SIL Open Font License) |
| `content/` | Jake's source text, including `part-four.md` |
| `drafts/` | The three front-page mockups. Draft 3 was chosen |

## Putting it on jakerecharte.com later

Copy `index.html`, `styles.css`, `app.js`, `data/`, `images/` and `fonts/` into a folder such as
`public/cal-ai/` in the portfolio's Next.js project. It is then served at `/cal-ai/`. All paths are
relative, so nothing else needs changing. It can also be embedded with an `<iframe src="/cal-ai/">`.

The page carries `noindex` because it is coursework and contains a fictional memo.
