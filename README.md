# web-games

Small browser games that also play well on phones (iPhone, Android). Built as PWAs, designed
so they can later ship to app stores.

## Games

| Game                                          | Status                                        |
| --------------------------------------------- | --------------------------------------------- |
| **Crate Shift**: push every crate onto a goal | Playable: 100 levels, touch and keyboard, PWA |

## Layout

```
packages/core/       shared code: seeded RNG, platform layer (storage, haptics, audio)
games/crate-shift/   Crate Shift (Vite app)
  src/logic/         pure game rules, solver and levels (no rendering)
  src/render/        3D board drawing and animation (Three.js)
  src/ui/            DOM screens, HUD and input (keyboard, swipe)
portal/              landing page that links to every game
docs/                repo-wide docs (VitePress site config in .vitepress/)
scripts/             build helpers (cross-platform Node)
```

Documentation (Turkish): https://halid-ali.github.io/web-games/docs/ (sources in `docs/` and
`games/*/docs/`). See [docs/setup.md](docs/setup.md) to get started and [CLAUDE.md](CLAUDE.md) for the
architecture rules.
