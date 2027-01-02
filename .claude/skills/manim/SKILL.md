---
name: manim
description: Install Manim Community and make animated videos with it in Python. Use when asked for a Manim animation, an animated chart, graph, diagram, formula or price chart as MP4 or GIF, a 3Blue1Brown-style explainer, or a transparent motion-graphics clip to place over other footage. Not for animation inside a web page or app.
---

# Manim

Manim Community (https://github.com/ManimCommunity/manim, MIT license) renders Python scenes to video. This skill is written for version 0.22.1. It is a different package from 3Blue1Brown's `manimgl`, and code for one often fails in the other.

## Install

```bash
bash .claude/skills/manim/scripts/setup.sh
```

This takes under a minute on Ubuntu or Debian and puts Manim in `~/.venvs/manim`. It is safe to run again. In a cloud session the installation is gone when the container is, so run it in each new one.

Add `--latex` only if the scene needs `Tex` or `MathTex`. It downloads about 260 MB and takes a couple of minutes, and Typst covers most formulas without it.

## Workflow

1. Write the scene file outside `.claude/`. `examples/price_chart.py` is a working start for both landscape and portrait.
2. Check the layout from a still of the last frame: `~/.venvs/manim/bin/manim -ql -s scene.py SceneName`. Open the PNG and look for overlaps and text that leaves the frame.
3. Render a low-quality draft with `-ql`, and look at frames from the middle too: `ffmpeg -i draft.mp4 -vf fps=2 frame_%03d.png`.
4. Render the final once the draft is right.

| Output | Flags |
|---|---|
| Landscape 1080p, 60 fps | `-qh` |
| Portrait 1080x1920 | `-r 1080,1920 --fps 60` |
| Square | `-r 1080,1080 --fps 60` |
| GIF | `--format gif` |
| Transparent, for overlays | `-t` (writes a `.mov`) |

Files land in `media/` under the current folder. Set another place with `--media_dir`, and don't commit it.

## Things that go wrong

- **Portrait comes out wrong.** `-r` changes the pixels but not the scene's coordinate frame. Put this at the top of the scene file, after the import: `config.frame_width = config.frame_height * config.aspect_ratio`. Then size things from `config.frame_width`, not fixed numbers.
- **"latex" not found, in a scene with no formula.** Axis numbers, `DecimalNumber`, `Integer` and string labels on axes use LaTeX by default. Without it, pass `axis_config={"include_numbers": True, "label_constructor": Text}`, `DecimalNumber(3.5, mob_class=Text)`, and a `Text(...)` object as the label.
- **Formulas without LaTeX.** Use `MathTypst("sum_(k=1)^n k = (n(n+1))/2")`, in Typst syntax rather than LaTeX.
- **A font is missing.** Manim logs a warning, uses another font and carries on. List the names it can use with `manimpango.list_fonts()`.
- **Text runs off the frame.** `Text` does not wrap. Break lines with `\n`, or use `scale_to_fit_width`.

## Sound

`self.add_sound("voice.mp3")` starts a sound at the current point in the scene. For a longer edit with music and several clips, render the clips here and join them in `ffmpeg` or a video tool.

## Charts with made-up numbers

When a chart uses invented prices or results, say so on screen, as the example does, so that viewers don't take it for real performance.
