# webskills
## Contents

- `.claude/skills/` — Claude skills (loaded automatically in Claude Code sessions that use this repository): UI UX Pro Max, SEO (Next.js / Astro / Nuxt), taste-skill, design-motion-principles and Emil Kowalski's design-engineering skills.
  - `remotion-*` — the official [Remotion](https://github.com/remotion-dev/skills) skills for making videos in code, version 4.0.553 (commit `82b4a2d`), copied unmodified. Start with `/remotion-create`. Remotion is free for individuals and for-profit organizations with up to 3 employees; larger companies need a [company license](https://www.remotion.dev/docs/license/pricing). Full terms: `.claude/skills/remotion-license/LICENSE.md`.
- `CLAUDE.md` — project preferences (use Next.js for websites; use `seo-nextjs` for SEO work).
- `.mcp.json` — MCP servers for this project: **21st.dev** (`https://21st.dev/api/mcp`). No API key is stored here. In Claude cloud sessions the key is added automatically from the environment's saved "21st.dev API key" network secret. On your own computer, set `TWENTYFIRST_API_KEY` before starting Claude Code. Approve the server once when Claude Code asks.
