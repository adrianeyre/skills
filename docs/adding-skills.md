# Adding skills

[Back to the README](../README.md)

The quickest way is to
[open an issue](https://github.com/adrianeyre/skills/issues) with a link to
the repository. To add it yourself, follow these steps and open a pull
request.

## Add a publisher's skills

Skills come only from the repositories in `data/sources.json`. That's on
purpose: thousands of fake skills have been published under the names of
popular ones, so nothing is listed until someone has looked at who made it.

1. Check the publisher is who they say they are, and read a few of their
   skills.
2. Add a line to `data/sources.json`:

   ```json
   { "repo": "owner/repository", "official": true, "category": "testing" }
   ```

   | Field      | Needed | What it means                                               |
   | ---------- | ------ | ----------------------------------------------------------- |
   | `repo`     | Yes    | The repository on GitHub                                    |
   | `official` | No     | `true` if the team behind a product publishes skills for it |
   | `category` | No     | Files every skill here, instead of going by its name        |
   | `only`     | No     | A pattern; only skills in folders that match are listed     |
   | `skip`     | No     | A pattern; skills in folders that match are left out        |

3. Run `pnpm catalogue`. It finds every `SKILL.md`, reads its name and
   description, and writes `data/skills.json`. Don't edit that file by hand.
4. Look through what changed, then run `pnpm check`.

## Add one of our picks

A pick is a skill chosen by hand, with its own description. Its repository
has to be in `data/sources.json` first.

1. Add it to `data/picks.json`:

   ```json
   {
     "name": "pdf",
     "repo": "anthropics/skills",
     "path": "skills/pdf",
     "category": "documents",
     "description": "What it does, in 20 to 200 characters."
   }
   ```

2. If it works with one agent only, add `"onlyFor"` with `claude`, `codex`,
   `cursor`, `gemini` or `copilot`.
3. Run `pnpm catalogue` and `pnpm check`.

## Categories

The categories are in `site/catalogue.ts`, their icons in `site/icons.ts`,
and the words that file a skill in each are in `scripts/categorise.ts`.

## Ratings

Ratings are worked out in `site/rating.ts` from GitHub stars, whether a skill
is official or a pick, and whether its repository is licensed and kept up to
date. GitHub stars come from GitHub's API when `pnpm catalogue` runs, and
belong to the whole repository.
[The site explains the points](https://skills.adrianeyre.co.uk/how-we-choose/#rating).
