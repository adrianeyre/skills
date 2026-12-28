# Tests

[Back to the README](../README.md)

`pnpm check` runs everything CI does. `pnpm test` runs only the tests, which
come in three parts:

| Command                   | What it checks                                                                 |
| ------------------------- | ------------------------------------------------------------------------------ |
| `pnpm test:unit`          | The data, ratings and front matter; every page's metadata, headings and links  |
| `pnpm test:behaviour`     | Search, filters, the menu, dialogs and the demo, in Chrome                     |
| `pnpm test:accessibility` | axe-core on each kind of page and dialog, light and dark; reflow; hidden focus |

Each builds the site first. The browser tests need Google Chrome.

The words drawn inside the illustrations are left out of the axe checks. They
are part of a picture, which has its own description.
