# web-games

Small browser games that also play well on phones (iPhone, Android). Built as PWAs, designed
so they can later ship to app stores.

## Games

| Game                                          | Status                                |
| --------------------------------------------- | ------------------------------------- |
| **Crate Shift**: push every crate onto a goal | Logic and levels done, rendering next |

## Layout

```
packages/core/       shared code: seeded RNG, platform layer (storage, haptics)
games/crate-shift/   Crate Shift
  src/logic/         pure game rules, solver and levels (no rendering)
```

See [docs/setup.md](docs/setup.md) to get started and [CLAUDE.md](CLAUDE.md) for the
architecture rules.
