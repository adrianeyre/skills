# Agent Skills

[![CI](https://github.com/adrianeyre/skills/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/adrianeyre/skills/actions/workflows/ci.yml?query=branch%3Amain)
[![Release](https://github.com/adrianeyre/skills/actions/workflows/release.yml/badge.svg?branch=main)](https://github.com/adrianeyre/skills/actions/workflows/release.yml)
[![Pages](https://img.shields.io/github/deployments/adrianeyre/skills/github-pages?label=pages)](https://skills.adrianeyre.co.uk)
[![Latest release](https://img.shields.io/github/v/release/adrianeyre/skills?sort=semver)](https://github.com/adrianeyre/skills/releases/latest)
[![Node](https://img.shields.io/badge/node-%3E%3D26.15-339933?logo=node.js&logoColor=white)](package.json)
[![pnpm](https://img.shields.io/badge/pnpm-%3E%3D12.31-F69220?logo=pnpm&logoColor=white)](package.json)
[![Conventional Commits](https://img.shields.io/badge/Conventional%20Commits-1.0.0-FE5196?logo=conventionalcommits&logoColor=white)](https://www.conventionalcommits.org)
[![semantic-release](https://img.shields.io/badge/semantic--release-conventionalcommits-e10079?logo=semantic-release)](https://github.com/semantic-release/semantic-release)

The best agent skills for Claude, Codex, Cursor, Gemini CLI, GitHub Copilot
and other AI agents, in one place you can search:
**[skills.adrianeyre.co.uk](https://skills.adrianeyre.co.uk)**

[![The home page: search and filters on the left, and a demo of finding and installing a skill](docs/images/home.png)](https://skills.adrianeyre.co.uk)

- **Nearly 7,000 skills** from over 170 publishers, each linked to its source
  on GitHub, with 177 picked by hand.
- **Search and filters** for agent (including Claude only), rating, our picks
  and category. The address keeps your search, so you can share it.
- **Ratings out of 5** worked out from facts anyone can check, not votes.
- **Guides** to [installing a skill](https://skills.adrianeyre.co.uk/install/)
  safely and [how skills are chosen and rated](https://skills.adrianeyre.co.uk/how-we-choose/).
- **Settings** for light or dark mode, six colour themes, motion, the order of
  results and where skills open.
- **Built to WCAG 2.2 AA**, light and dark, from a phone to a wide screen.

| Search and filter                                                         | In dark mode                                             |
| ------------------------------------------------------------------------- | -------------------------------------------------------- |
| ![Search results for “postgres”, rated 3 or more](docs/images/search.png) | ![The home page in dark mode](docs/images/home-dark.png) |

[See every screenshot](docs/screenshots.md).

## Run it on your computer

You need [Node.js](https://nodejs.org/) 26.15.1 or later and
[pnpm](https://pnpm.io/installation) 12.31 or later.

```sh
git clone https://github.com/adrianeyre/skills.git
cd skills
pnpm install
pnpm dev
```

Then open <http://localhost:4827>. The site rebuilds when you change a file;
reload the page to see it. [More on setup](docs/setup.md), including the
other commands and changing the port.

## Documentation

| Guide                                  | What's in it                                           |
| -------------------------------------- | ------------------------------------------------------ |
| [Setup](docs/setup.md)                 | Installing, running, every command, common problems    |
| [Adding skills](docs/adding-skills.md) | Suggesting a skill, adding a publisher or a pick       |
| [How it works](docs/how-it-works.md)   | Where everything is, and how the site is built         |
| [Design](docs/design.md)               | Accessibility, illustrations, icons and search engines |
| [Tests](docs/testing.md)               | What's checked, and how to run it                      |
| [Releasing](docs/releasing.md)         | CI, versions, the changelog and publishing             |
| [Screenshots](docs/screenshots.md)     | Every page, and how to retake them                     |

## Before you install a skill

A skill can do anything your agent can. The publishers here were chosen, but
nobody has audited their skills' code, and a rating isn't a safety check.
[Check a skill first](https://skills.adrianeyre.co.uk/install/#before).
