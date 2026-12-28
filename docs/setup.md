# Setup

[Back to the README](../README.md)

## What you need

- [Node.js](https://nodejs.org/) 26.15.1 or later. It runs the TypeScript
  directly, so there's nothing to compile first.
- [pnpm](https://pnpm.io/installation) 12.31 or later.
- Google Chrome, only for the browser tests, screenshots and icons.
- The [GitHub CLI](https://cli.github.com/), signed in, only to refresh the
  skills.

## Install and run

```sh
git clone https://github.com/adrianeyre/skills.git
cd skills
pnpm install
pnpm dev
```

Open <http://localhost:4827>. To use another port:

```sh
PORT=5000 pnpm dev
```

## Commands

| Command            | What it does                                             |
| ------------------ | -------------------------------------------------------- |
| `pnpm dev`         | Builds and serves the site, and rebuilds on every change |
| `pnpm build`       | Builds the site into `dist/`                             |
| `pnpm preview`     | Builds and serves the site once                          |
| `pnpm check`       | Formatting, lint, types and every test                   |
| `pnpm test`        | Every test ([more about them](testing.md))               |
| `pnpm format`      | Formats every file                                       |
| `pnpm catalogue`   | Fetches the skills and their GitHub stars again          |
| `pnpm images`      | Draws the icons and the share image again                |
| `pnpm screenshots` | Takes the screenshots in these docs again                |

## Common problems

- **`npm` refuses to run.** The project names pnpm as its package manager.
  Use pnpm.
- **The port is in use.** Stop the other program, or set `PORT`.
- **A test can't find Chrome.** Install Google Chrome; the tests use yours
  instead of downloading one.
