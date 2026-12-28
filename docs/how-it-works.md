# How it works

[Back to the README](../README.md)

The site is plain HTML files, built by a script and served by GitHub Pages.
There's no server and no framework. Our picks and every category can be read
without JavaScript; the search, filters and settings need it.

## Where things are

| Path                   | What it holds                                                   |
| ---------------------- | --------------------------------------------------------------- |
| `data/sources.json`    | The repositories skills come from                               |
| `data/picks.json`      | The skills picked by hand                                       |
| `data/skills.json`     | Every skill, written by `pnpm catalogue`                        |
| `scripts/`             | Fetching the skills, and taking screenshots                     |
| `site/build.ts`        | Builds everything into `dist/`                                  |
| `site/page.ts`         | The pages' HTML                                                 |
| `site/guides.ts`       | The text of the two guides                                      |
| `site/policies.ts`     | The footer's dialogs, including the changelog                   |
| `site/seo.ts`          | Structured data, the sitemap, `robots.txt` and `llms.txt`       |
| `site/settings.ts`     | What the settings page offers                                   |
| `site/themes.ts`       | Every theme's colours                                           |
| `site/browser/main.ts` | The search, filters, dialogs, settings and the menu's width     |
| `site/demos/`          | The illustrations                                               |
| `site/brand/`          | The icon and share image, as drawn; `site/public/` has the PNGs |

## From GitHub to the page

1. `pnpm catalogue` asks GitHub's API for every `SKILL.md` in the listed
   repositories, with each repository's stars, licence and last change.
2. It leaves out tests, samples and copies, files each skill in a category,
   and adds our picks.
3. `pnpm build` checks every entry and stops if one is wrong. It then works
   out the ratings and writes the pages.
4. It also writes a compact index of every skill, which the page fetches the
   first time someone searches.

## What the browser stores

Only the settings and the menu's width, in local storage, each once someone
changes it from the default. The search and filters are kept in the page's
address. If you store anything else, update the privacy and cookie policies in `site/policies.ts`.
