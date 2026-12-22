# web-games

Small browser games that also play well on phones. Each game ships as a PWA and is
designed so it can later be wrapped with Capacitor for the App Store and Play Store.

## Architecture rules

- **Logic is pure.** `games/<game>/src/logic/` holds state and rules as plain TypeScript:
  `(state, action) => state`. No Phaser, Three.js, DOM or browser globals there (ESLint
  enforces this). State must stay JSON-serializable. This lets the same logic run on a
  multiplayer server later.
- **Render only draws.** `games/<game>/src/render/` draws state (Crate Shift: Three.js). Input, HUD and
  menus live in the DOM (`src/ui/`): sharper text, accessible, easy to lay out on any screen.
- **Platform differences go through `@web-games/core`'s `Platform`** (storage, haptics, audio).
  Games never call `localStorage` or `navigator` directly, so a native platform can be
  swapped in later.
- Randomness uses the seeded `createRng` from core, never `Math.random()` in logic.
- Each game is its own app and must build on its own (separate store app later).
- Bundle every asset; no CDN loads, relative asset paths only.

## Content rules

- All game names, levels, art and sound are original. Do not copy levels, names or assets
  from existing games or public level collections.
- Every Crate Shift level must pass the solver test in `levels.test.ts`.

## Documentation

- Docs live next to what they describe: `docs/` for the repo, `games/<game>/docs/` for each game.
  They are written in Turkish (file names in English) and published with VitePress at `/web-games/docs/`.
- Every PR adds an entry to the matching `changelog.md`. If a problem came up, add it to `issues.md`
  (symptom, root cause, fix, lesson). New trade-offs get a decision record. Update `roadmap.md` when
  plans change. Rules and templates: `docs/conventions.md`.
- Use GitHub alert syntax (`> [!TIP]`) and ```mermaid blocks so pages also read well on GitHub.
- `npm run docs:dev` previews the docs site.

## Commands

- `npm run check` runs lint, format check, typecheck and tests (same as CI).
- `npm test` / `npm run test:watch` for tests only.
- `npm run dev:crate-shift` to play locally, `npm run build` to build the Pages site.
- The built-in browser pane in the Claude app blocks service workers; test install and
  offline behavior in a real browser.

## Git

- Work on a branch and open a pull request. Never push to `main` directly.
- Commit messages, code comments and file names in English.
