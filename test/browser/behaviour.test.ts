// What people do on the site: search, filter, sort, share a search, and
// open the footer's dialogs, by mouse and by keyboard.
import assert from "node:assert/strict";
import { test } from "node:test";
import { useSite } from "./browser.ts";

const open = useSite();

test("searching looks through every skill, best first", async () => {
  const page = await open("/");
  await page.getByLabel("Search all skills").fill("postgres");
  await page.locator("#results .skill").first().waitFor();
  assert.match(
    (await page.locator("#result-count").textContent()) ?? "",
    /^\d+ matching skills$/,
  );
  assert.equal(await page.locator("#picks").isVisible(), false);
  for (const text of await page.locator("#results .skill").allTextContents()) {
    assert.match(text.toLowerCase(), /postgres/);
  }
  assert.equal(new URL(page.url()).search, "?q=postgres");

  await page.getByRole("button", { name: "Clear all" }).click();
  await page.locator("#picks").waitFor();
  assert.equal(new URL(page.url()).search, "");
  assert.equal(await page.evaluate("document.activeElement.id"), "q");
  await page.close();
});

test("the agent, rating, picks and category filters work together", async () => {
  const page = await open("/");
  await page.getByLabel("Claude only").check();
  await page.locator("#results .skill").first().waitFor();
  const only = await page.locator("#results .skill-agent").allTextContents();
  assert.ok(only.length > 0);
  assert.deepEqual([...new Set(only)], ["Claude only"]);

  await page.getByLabel("All agents").check();
  await page.getByLabel("4 stars and up").check();
  await page.getByLabel("Our picks only").check();
  await page
    .getByRole("group", { name: "Category" })
    .getByLabel("Security")
    .check();
  await page.waitForFunction(
    `document.querySelectorAll("#results .skill").length > 0 && [...document.querySelectorAll("#results .skill-notes a")].every((a) => a.textContent === "Security")`,
  );
  const ratings = await page.locator("#results .rating").allTextContents();
  for (const text of ratings) {
    assert.ok(Number(/Rated ([\d.]+)/.exec(text)?.[1]) >= 4, text);
  }
  assert.equal(
    new URL(page.url()).search,
    "?rating=4&picks=1&category=security",
  );
  await page.close();
});

test("a shared address brings back the search, filters and order", async () => {
  const page = await open("/?q=react&category=web-mobile&sort=name");
  await page.locator("#results .skill").first().waitFor();
  assert.equal(
    await page.getByLabel("Search all skills").inputValue(),
    "react",
  );
  assert.equal(
    await page.getByRole("radio", { name: /^Web and mobile/ }).isChecked(),
    true,
  );
  const names = await page.locator("#results h3").allTextContents();
  assert.deepEqual(
    names,
    names.toSorted((a, b) => a.localeCompare(b, "en")),
  );
  await page.close();
});

test("more results show as the page scrolls, to the last one", async () => {
  const page = await open("/?agent=codex");
  const cards = page.locator("#results .skill");
  await cards.first().waitFor();
  assert.equal(await cards.count(), 50);
  await page.evaluate("scrollTo(0, document.body.scrollHeight)");
  await page.waitForFunction(
    () => document.querySelectorAll("#results .skill").length > 50,
  );
  assert.equal(await page.getByRole("button", { name: /more/ }).count(), 0);

  // A search with a few pages of results ends with every one of them.
  await page.getByLabel("Search all skills").fill("postgres");
  await page.waitForFunction(() => location.search.includes("postgres"));
  const total = parseInt(
    (await page.locator("#result-count").textContent()) ?? "",
  );
  assert.ok(total > 50, String(total));
  await page.waitForFunction((total) => {
    scrollTo(0, document.body.scrollHeight);
    return document.querySelectorAll("#results .skill").length === total;
  }, total);
  await page.close();
});

test("a tall window fills with results without scrolling", async () => {
  const page = await open("/?agent=codex", {
    viewport: { width: 1280, height: 6000 },
  });
  await page.waitForFunction(() => {
    const list = document.querySelector("#results-list");
    return (list?.getBoundingClientRect().bottom ?? 0) > innerHeight;
  });
  await page.close();
});

test("a card's category and stars sit just above its line", async () => {
  for (const path of ["/", "/?q=postgres", "/category/security/"]) {
    const page = await open(path);
    await page.locator(".skill-notes:visible").first().waitFor();
    const gaps = await page.locator(".skill:visible").evaluateAll((cards) =>
      cards.flatMap((card) => {
        const notes = card.querySelector(".skill-notes");
        const facts = card.querySelector(".skill-facts");
        return notes === null || facts === null
          ? []
          : [
              Math.round(
                facts.getBoundingClientRect().top -
                  notes.getBoundingClientRect().bottom,
              ),
            ];
      }),
    );
    assert.ok(gaps.length > 0);
    assert.deepEqual([...new Set(gaps)], [12], path);
    await page.close();
  }
});

test("a search that finds nothing says what to do", async () => {
  const page = await open("/?q=zzzzqqq");
  await page.getByText("No skills match.").waitFor();
  await page.close();
});

test("the picks stay if the full list can't be loaded", async () => {
  const page = await open("/");
  await page.route("**/assets/skills-*.json", (route) => route.abort());
  await page.getByLabel("Search all skills").fill("react");
  await page.getByText("The full list couldn't be loaded").waitFor();
  assert.equal(await page.locator("#picks").isVisible(), true);
  await page.close();
});

test("searching from another page goes to the results", async () => {
  const page = await open("/install/");
  await page.getByLabel("Search all skills").fill("terraform");
  await page.keyboard.press("Enter");
  await page.locator("#results .skill").first().waitFor();
  assert.equal(new URL(page.url()).pathname, "/");
  await page.close();
});

test("the footer's dialogs open and close from the keyboard, in place", async () => {
  const page = await open("/");
  await page.evaluate("scrollTo(0, 900)");
  for (const name of [
    /^Version/,
    "Privacy Policy",
    "Terms and Conditions",
    "Cookie Policy",
    "Accessibility",
  ]) {
    const button = page.getByRole("contentinfo").getByRole("button", { name });
    await button.evaluate((element) => {
      element.focus({ preventScroll: true });
    });
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog");
    await dialog.waitFor();
    await page.keyboard.press("Escape");
    await dialog.waitFor({ state: "hidden" });
    assert.ok(
      await button.evaluate((element) => element === document.activeElement),
    );
    assert.equal(await page.evaluate("scrollY"), 900, String(name));
  }
  await page.close();
});

test("a dialog closes with its button and from outside it", async () => {
  const page = await open("/");
  const version = page
    .getByRole("contentinfo")
    .getByRole("button", { name: /^Version/ });
  await version.click();
  await page.getByRole("button", { name: "Close Changelog" }).click();
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  await version.click();
  await page.getByRole("dialog").waitFor();
  await page.mouse.click(5, 5);
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  await page.close();
});

test("Website design opens the repository in a new tab", async () => {
  const page = await open("/");
  const link = page.getByRole("link", { name: /^Website design/ });
  assert.equal(
    await link.getAttribute("href"),
    "https://github.com/adrianeyre/skills",
  );
  assert.equal(await link.getAttribute("target"), "_blank");
  await page.close();
});

test("the header, sidebar and footer stay put as the page scrolls", async () => {
  const page = await open("/");
  const places = () =>
    page.evaluate(() =>
      ["#site-header", ".sidebar", "#site-footer"].map((selector) => {
        const box = document.querySelector(selector)?.getBoundingClientRect();
        return [Math.round(box?.top ?? -1), Math.round(box?.bottom ?? -1)];
      }),
    );
  const atTop = await places();
  await page.evaluate("scrollTo(0, 3000)");
  assert.deepEqual(await places(), atTop);
  const [header = [], sidebar = [], footer = []] = atTop;
  assert.equal(header[0], 0);
  assert.equal(footer[1], 800);
  // The sidebar fills the space between them.
  assert.ok(Math.abs(Number(sidebar[0]) - Number(header[1])) <= 1);
  assert.ok(Math.abs(Number(sidebar[1]) - Number(footer[0])) <= 1);
  await page.close();
});

test("nothing breaks the page's own security policy or logs an error", async () => {
  const page = await open("/404.html");
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  for (const path of ["/", "/?q=go", "/install/", "/category/data/"]) {
    await page.goto(new URL(path, page.url()).href, {
      waitUntil: "networkidle",
    });
  }
  assert.deepEqual(errors, []);
  await page.close();
});

test("the menu's groups and the page's categories start open, and fold", async () => {
  const page = await open("/");
  assert.equal(
    await page.locator(".filter-group:not([open]), .group:not([open])").count(),
    0,
  );
  const group = page.locator(".filter-group").filter({ hasText: "Rating" });
  await group.getByText("4 stars and up").click();
  await group.locator("summary").click();
  assert.equal(await group.getByRole("radio").first().isVisible(), false);
  // Folded, it still says what's chosen.
  assert.match(
    (await group.locator("summary").textContent()) ?? "",
    /4 stars and up/,
  );
  await page.getByRole("button", { name: "Clear all" }).click();

  const category = page.locator("#group-security");
  await category.locator("summary").click();
  assert.equal(await category.locator(".skill").first().isVisible(), false);
  await page.keyboard.press("Enter");
  assert.equal(await category.locator(".skill").first().isVisible(), true);
  await page.close();
});

test("every filter fits on one line at the menu's narrowest", async () => {
  const page = await open("/");
  const heights = await page
    .locator(".option-label")
    .evaluateAll((labels) => labels.map((label) => label.clientHeight));
  assert.ok(Math.max(...heights) < 30, String(heights));
  await page.close();
});

test("the menu's edge drags, moves by key and click, and is remembered", async () => {
  const page = await open("/");
  const width = async () =>
    Math.round((await page.locator(".sidebar").boundingBox())?.width ?? 0);
  const drag = async (by: number) => {
    const box = await page.locator("#resizer").boundingBox();
    assert.ok(box !== null);
    const x = box.x + 4;
    await page.mouse.move(x, 300);
    await page.mouse.down();
    await page.mouse.move(x + by, 300, { steps: 5 });
    await page.mouse.up();
  };
  const narrowest = await width();
  await drag(120);
  assert.ok(Math.abs((await width()) - narrowest - 120) <= 6);
  const chosen = await width();
  await page.reload();
  assert.equal(await width(), chosen);

  // Never narrower than it started, and then there's nothing to remember.
  await drag(-400);
  assert.equal(await width(), narrowest);
  assert.equal(await page.evaluate("localStorage.length"), 0);

  const edge = page.getByRole("separator", { name: "Menu width" });
  await edge.press("ArrowRight");
  assert.equal(await width(), narrowest + 16);
  await edge.press("Home");
  await edge.click({ position: { x: 4, y: 100 } });
  assert.ok((await width()) > narrowest);
  await edge.click({ position: { x: 4, y: 100 } });
  assert.equal(await width(), narrowest);
  await page.close();
});

test("the demo plays once, and can be stopped and played again", async () => {
  const page = await open("/", { reducedMotion: "no-preference" });
  await page.getByRole("button", { name: "Stop the demo" }).click();
  await page.getByRole("button", { name: "Play the demo" }).click();
  await page.getByRole("button", { name: "Stop the demo" }).waitFor();
  await page.close();

  const still = await open("/");
  await still.locator(".sd-terminal[data-show=true]").waitFor();
  assert.equal(await still.locator("#demo-button").isVisible(), false);
  await still.close();
});
