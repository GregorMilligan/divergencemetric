# Divergence Metric

Source for [divergencemetric.com](https://divergencemetric.com): a textbook, runnable labs, Manim lectures and a papers hub on information theory, divergences and optimal transport for machine learning.

## Layout

| Folder | What's in it |
|---|---|
| `book/` | Chapters (`.qmd`, Markdown + LaTeX + Python) |
| `labs/` | Jupyter notebooks, one per chapter |
| `lectures/` | Lecture pages that embed the rendered videos |
| `manim/` | Manim source for the lectures (`style.py` holds the shared look) |
| `papers/` | The papers hub |
| `assets/` | Site theme (`theme.scss`) and plot palette (`palette.py`) |
| `references.bib` | Bibliography for every page |

## Working locally

```bash
pip install -r requirements.txt   # plus: pip install manim  (for lectures)
quarto preview                    # live preview at http://localhost:4200
```

Pushing to `main` builds the site and publishes it to GitHub Pages automatically.

## Rendering a lecture

```bash
cd manim && manim -pqh template_scene.py TitleCard
```
