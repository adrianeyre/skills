# Design

[Back to the README](../README.md)

## Accessibility

The site is built to meet WCAG 2.2 at Level AA. When you change it, keep to
these:

- Colours are tokens in `site/themes.ts`: six themes, each in light and dark.
  Text needs 4.5:1 contrast, and controls 3:1. Use the tokens, never a colour
  of your own, so every theme works.
- The header, menu and footer stay in view, so anything focused has to stop
  clear of them. They stop sticking in short windows, such as at 400% zoom.
- Nothing needs a drag. The menu's edge can also be moved with the arrow
  keys, or clicked.
- Motion that lasts over five seconds needs a way to stop it, and none of it
  plays when a device asks for reduced motion.

[The tests](testing.md) check these, but can't find everything. Try a change
with a keyboard and a screen reader too.

## Illustrations

The demo on the home page and the other product pictures are made with
[Stageshow](https://github.com/benjitaylor/skills/tree/main/stageshow), a
skill and React kit by Benji Taylor. `site/demos/kit/` is a copy of the parts
used here, and the scenes are beside it. Only pages with an illustration load
React. To assistive technology each one is a picture with a description.

## Icons and the share image

`site/brand/` has the drawings. `pnpm images` turns them into the favicon,
the Apple, Android and Windows icons, and the image shown when a link is
shared. Category icons are from [Phosphor](https://phosphoricons.com/).

## Search engines

Every page has its own title, description, canonical address, share tags and
structured data, and is in the sitemap. Ratings are left out of the
structured data on purpose: search engines expect those to be reviews, and
these aren't.
