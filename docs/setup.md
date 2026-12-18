# Setup

## Requirements

- Node.js 22 or newer (CI uses the version in `.nvmrc`). npm comes with Node.

## Install

```bash
npm install
```

## Everyday commands

| Command              | What it does                                         |
| -------------------- | ---------------------------------------------------- |
| `npm run check`      | Lint, format check, typecheck and tests (same as CI) |
| `npm test`           | Run tests once                                       |
| `npm run test:watch` | Run tests on every change                            |
| `npm run format`     | Format all files with Prettier                       |

## Removal

Delete the repository folder. Nothing is installed outside it (dependencies live in
`node_modules/` inside the repo).
