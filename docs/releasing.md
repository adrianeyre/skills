# Releasing

[Back to the README](../README.md)

Merging to `main` releases and publishes the site. There's nothing to run.

1. **CI** (`.github/workflows/ci.yml`) runs its checks side by side: format,
   lint, types, data and pages, behaviour, and accessibility.
2. When they pass, **Release** (`.github/workflows/release.yml`) starts.
   [semantic-release](https://semantic-release.gitbook.io/) reads the commit
   messages since the last version. If there's something to release, it
   updates `package.json` and `CHANGELOG.md`, tags the commit and makes a
   GitHub release.
3. The site is built from that commit and published to GitHub Pages, so the
   version in the footer opens the new changelog.

## Commit messages

They follow [Conventional Commits](https://www.conventionalcommits.org), and
decide the version. If you squash a pull request, its title is the one that
counts.

| Message starts with                            | Version        |
| ---------------------------------------------- | -------------- |
| `fix:`                                         | 1.2.3 to 1.2.4 |
| `feat:`                                        | 1.2.3 to 1.3.0 |
| `feat!:`, or `BREAKING CHANGE:` in the message | 1.2.3 to 2.0.0 |
| `docs:`, `chore:`, `test:`, `ci:`, `refactor:` | No release     |

The site is published either way.

## Settings on GitHub

- **Pages:** the source is GitHub Actions, and the custom domain is
  `skills.adrianeyre.co.uk`.
- **Branch protection:** if `main` is protected, let GitHub Actions push to
  it, or the release commit will be refused.

To publish again without a merge, run the Release workflow by hand from the
Actions tab.
