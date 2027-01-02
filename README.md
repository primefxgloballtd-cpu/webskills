# webskills
## Contents

- `.claude/skills/` — Claude skills (loaded automatically in Claude Code sessions that use this repository): UI UX Pro Max, SEO (Next.js / Astro / Nuxt), taste-skill, design-motion-principles and Emil Kowalski's design-engineering skills.
- `.claude/skills/manim/` — makes animated videos in Python with [Manim Community](https://github.com/ManimCommunity/manim). Its `scripts/setup.sh` installs Manim 0.22.1; run it once per cloud session.
- `CLAUDE.md` — project preferences (use Next.js for websites; use `seo-nextjs` for SEO work).
- `.mcp.json` — MCP servers for this project: **21st.dev** (`https://21st.dev/api/mcp`). No API key is stored here. In Claude cloud sessions the key is added automatically from the environment's saved "21st.dev API key" network secret. On your own computer, set `TWENTYFIRST_API_KEY` before starting Claude Code. Approve the server once when Claude Code asks.
