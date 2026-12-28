// What the pages do beyond their HTML: the home page's search and filters,
// and dialogs in browsers that don't yet open them from HTML alone.
// The search and filters live in the page's address. The settings and the
// menu's width are stored, in this browser, once someone changes them.
import { defaultOf, settingNames } from "../settings.ts";
import {
  byRating,
  type SearchIndex,
  type Skill,
  skillItem,
  unpack,
} from "../skill.ts";
import {
  applyPreferences,
  changedEvent,
  preference,
  resetPreferences,
  setPreference,
} from "./preferences.ts";

/* ---------- Settings ---------- */

// site/browser/look.ts has already applied them. This keeps up with changes
// made in another tab, or on the settings page before coming back here.
addEventListener("storage", applyPreferences);
addEventListener("pageshow", (event) => {
  if (event.persisted) applyPreferences();
});

// The browser's own bar matches the page.
const colourBar = () => {
  const page = getComputedStyle(document.documentElement).getPropertyValue(
    "--page",
  );
  for (const meta of document.querySelectorAll("meta[name=theme-color]")) {
    meta.setAttribute("content", page.trim());
  }
};
addEventListener(changedEvent, colourBar);
matchMedia("(prefers-color-scheme: dark)").addEventListener(
  "change",
  colourBar,
);
colourBar();

// Set as a skill is opened, so it covers search results too.
document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return;
  const link = event.target.closest<HTMLAnchorElement>(".skill h3 a");
  if (link === null) return;
  const newTab = preference("links") === "new";
  link.target = newTab ? "_blank" : "";
  link.rel = newTab ? "noopener" : "";
});

const settingsForm = document.querySelector<HTMLFormElement>("#settings");
if (settingsForm !== null) {
  const status = document.getElementById("settings-status");
  const inputs = [...settingsForm.querySelectorAll("input")];
  const show = () => {
    for (const name of settingNames) {
      const value = preference(name);
      for (const input of inputs) {
        if (input.name === name) input.checked = input.value === value;
      }
    }
  };
  settingsForm.addEventListener("change", ({ target }) => {
    if (!(target instanceof HTMLInputElement)) return;
    const name = settingNames.find((each) => each === target.name);
    if (name !== undefined) setPreference(name, target.value);
    if (status !== null) status.textContent = "";
  });
  settingsForm.addEventListener("reset", (event) => {
    event.preventDefault();
    resetPreferences();
    if (status !== null) status.textContent = "All settings are reset.";
  });
  addEventListener(changedEvent, show);
  show();
}

/* ---------- The sticky header and footer ---------- */

// The sidebar fits between them, and scrolling to a focused control stops
// clear of them (WCAG 2.4.11). They wrap on narrow screens, so their
// heights are measured.
for (const name of ["header", "footer"]) {
  const bar = document.getElementById(`site-${name}`);
  if (bar === null) continue;
  new ResizeObserver(() => {
    document.documentElement.style.setProperty(
      `--${name}-height`,
      `${String(bar.offsetHeight)}px`,
    );
  }).observe(bar);
}

/* ---------- Dialogs ---------- */

const opensDialogs = "command" in HTMLButtonElement.prototype;
for (const button of document.querySelectorAll("button[commandfor]")) {
  if (opensDialogs) break;
  button.addEventListener("click", () => {
    const dialog = document.getElementById(
      button.getAttribute("commandfor") ?? "",
    );
    if (!(dialog instanceof HTMLDialogElement)) return;
    if (button.getAttribute("command") === "close") dialog.close();
    else dialog.showModal();
  });
}
for (const dialog of document.querySelectorAll("dialog")) {
  // A click on the backdrop lands on the dialog itself; its content fills
  // it, so nothing else does.
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

/* ---------- The sidebar's filters ---------- */

// Beside the page they're always open. On a phone they start closed, so the
// skills come first.
const details = document.querySelector<HTMLDetailsElement>("#filters");
if (details !== null) {
  const wide = matchMedia("(min-width: 60rem)");
  const fit = () => {
    details.open = wide.matches;
  };
  wide.addEventListener("change", fit);
  fit();
}

/* ---------- The sidebar's width ---------- */

// Its right edge can be dragged, moved with the arrow keys, or clicked to
// switch between the narrowest and widest (WCAG 2.5.7: nothing needs a drag).
const resizer = document.getElementById("resizer");
const menu = document.querySelector<HTMLElement>(".sidebar");
if (resizer !== null && menu !== null) resizes(resizer, menu);

function resizes(edge: HTMLElement, menu: HTMLElement): void {
  const key = "menu-width";
  const root = document.documentElement;
  // In rem, so the menu still fits its words when text is larger.
  const rem = () => parseFloat(getComputedStyle(root).fontSize);
  const narrowest = parseFloat(
    getComputedStyle(root).getPropertyValue("--menu-narrowest"),
  );
  const widest = () =>
    Math.max(narrowest, Math.min(36, (innerWidth * 0.45) / rem()));
  let width = narrowest;

  const show = (wanted: number) => {
    width = Math.min(widest(), Math.max(narrowest, wanted));
    root.style.setProperty("--menu-width", `${width.toFixed(2)}rem`);
    edge.setAttribute("aria-valuemin", "0");
    edge.setAttribute("aria-valuemax", "100");
    const share = (width - narrowest) / (widest() - narrowest || 1);
    edge.setAttribute("aria-valuenow", String(Math.round(share * 100)));
    edge.setAttribute(
      "aria-valuetext",
      `${String(Math.round(width * rem()))} pixels`,
    );
  };
  // Storage can be turned off; the menu still resizes, for this page.
  const save = () => {
    try {
      if (width === narrowest) localStorage.removeItem(key);
      else localStorage.setItem(key, width.toFixed(2));
    } catch {
      /* Not kept. */
    }
  };
  const saved = (): number => {
    try {
      return Number(localStorage.getItem(key)) || narrowest;
    } catch {
      return narrowest;
    }
  };

  let from: number | undefined;
  let moved = false;
  edge.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    edge.setPointerCapture(event.pointerId);
    from = event.clientX;
    moved = false;
  });
  edge.addEventListener("pointermove", (event) => {
    if (from === undefined) return;
    moved ||= Math.abs(event.clientX - from) > 3;
    if (!moved) return;
    root.classList.add("is-resizing");
    show((event.clientX - menu.getBoundingClientRect().left) / rem());
  });
  const finish = (clicked: boolean) => {
    if (from === undefined) return;
    from = undefined;
    root.classList.remove("is-resizing");
    if (clicked && !moved) show(width > narrowest ? narrowest : widest());
    save();
  };
  edge.addEventListener("pointerup", () => {
    finish(true);
  });
  edge.addEventListener("pointercancel", () => {
    finish(false);
  });
  edge.addEventListener("keydown", (event) => {
    const to = {
      ArrowLeft: width - 1,
      ArrowRight: width + 1,
      Home: narrowest,
      End: widest(),
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    show(to);
    save();
  });
  for (const event of ["resize", changedEvent]) {
    addEventListener(event, () => {
      show(saved());
    });
  }
  edge.hidden = false;
  show(saved());
}

/* ---------- Search ---------- */

const form = document.querySelector<HTMLFormElement>("#finder");
if (form !== null) finder(form);

function finder(form: HTMLFormElement): void {
  const find = (id: string): HTMLElement => {
    const element = document.getElementById(id);
    if (element === null) throw new Error(`No #${id} on the page`);
    return element;
  };
  const search = find("q") as HTMLInputElement;
  const sort = find("sort") as HTMLSelectElement;
  const status = find("result-count");
  const tools = find("results-tools");
  const results = find("results");
  const list = find("results-list");
  const more = find("more");
  const empty = find("empty");
  const picks = find("picks");
  const active = find("filters-active");
  const picksStatus = status.textContent;

  const number = (value: number) => value.toLocaleString("en-GB");
  const plain = (text: string) =>
    text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

  const options = [
    ...form.querySelectorAll<HTMLInputElement>(".option input"),
  ].map((input) => ({
    input,
    count: input.parentElement?.querySelector("[data-count]"),
  }));
  const categoryNames = new Map(
    options
      .filter(({ input }) => input.name === "category")
      .map(({ input }) => [
        input.value,
        input.parentElement?.querySelector(".option-label")?.textContent ?? "",
      ]),
  );

  /* The skills, fetched once, when the search or a filter is first used. */

  interface Entry {
    readonly skill: Skill;
    readonly name: string;
    readonly text: string;
  }
  let loading: Promise<Entry[]> | undefined;
  const load = (): Promise<Entry[]> => {
    loading ??= fetch(form.dataset["index"] ?? "")
      .then((response) => {
        if (!response.ok) throw new Error(`HTTP ${String(response.status)}`);
        return response.json() as Promise<SearchIndex>;
      })
      .then((index) =>
        unpack(index).map((skill) => ({
          skill,
          name: plain(`${skill.name} ${skill.name.replaceAll("-", " ")}`),
          text: plain(
            `${skill.name} ${skill.name.replaceAll("-", " ")} ${skill.repo} ${skill.description} ${categoryNames.get(skill.category) ?? ""}`,
          ),
        })),
      )
      .catch((error: unknown) => {
        // The next use tries again.
        loading = undefined;
        throw error;
      });
    return loading;
  };

  /* What's asked for. */

  const filterNames = ["agent", "rating", "picks", "category"] as const;
  type Filters = Record<(typeof filterNames)[number], string>;
  const readFilters = (): Filters => {
    const values = new FormData(form);
    const value = (name: string) => {
      const found = values.get(name);
      return typeof found === "string" ? found : "";
    };
    return {
      agent: value("agent"),
      rating: value("rating"),
      picks: value("picks"),
      category: value("category"),
    };
  };
  const matches = (
    { onlyFor, rating, pick, category }: Skill,
    filters: Filters,
  ): boolean =>
    (filters.agent === "" ||
      (filters.agent === "claude-only"
        ? onlyFor === "claude"
        : onlyFor === undefined || onlyFor === filters.agent)) &&
    (filters.rating === "" || rating >= Number(filters.rating)) &&
    (filters.picks === "" || pick) &&
    (filters.category === "" || category === filters.category);

  /* Showing it. */

  const step = 50;
  let found: Skill[] = [];
  let shown = 0;
  const showMore = () => {
    const next = found.slice(shown, shown + step);
    list.insertAdjacentHTML(
      "beforeend",
      next
        .map((skill) =>
          skillItem(skill, {
            category: categoryNames.get(skill.category),
          }),
        )
        .join(""),
    );
    shown += next.length;
    more.hidden = shown >= found.length;
  };
  // #more marks the end of the list. More are added before it comes into
  // view, so scrolling, or tabbing through the links, never has to wait.
  const nearEnd = new IntersectionObserver(
    ([entry]) => {
      if (entry?.isIntersecting !== true) return;
      showMore();
      // Watched afresh, or a tall window that's still not full gets no more.
      nearEnd.unobserve(more);
      nearEnd.observe(more);
    },
    { rootMargin: "0px 0px 1000px" },
  );
  nearEnd.observe(more);

  // Only a change is written, so screen readers aren't told it twice.
  const say = (message: string) => {
    if (status.textContent !== message) status.textContent = message;
  };

  const showPicks = () => {
    document.body.classList.remove("is-searching");
    results.hidden = true;
    picks.hidden = false;
    tools.hidden = true;
    say(picksStatus);
  };

  let latest = 0;
  const update = async (): Promise<void> => {
    const run = ++latest;
    const words = plain(search.value).split(/\s+/).filter(Boolean);
    const filters = readFilters();
    const on = filterNames.filter((name) => filters[name] !== "").length;
    active.textContent = on === 0 ? "" : ` (${String(on)} on)`;
    // A folded group still says what's chosen in it.
    for (const { input } of options) {
      if (!input.checked) continue;
      const chosen = input
        .closest(".filter-group")
        ?.querySelector(".filter-chosen");
      if (chosen != null) {
        chosen.textContent =
          input.parentElement?.querySelector(".option-label")?.textContent ??
          "";
      }
    }
    const picksChosen = document.querySelector(
      ".filter-group:has([name=picks]) .filter-chosen",
    );
    if (picksChosen !== null && filters.picks === "") {
      picksChosen.textContent = "All skills";
    }
    const idle = words.length + on === 0;
    // With nothing asked for and nothing fetched, the page is as it came.
    if (idle && loading === undefined) {
      showPicks();
      return;
    }

    const slow = setTimeout(() => {
      say("Loading skills…");
    }, 300);
    let entries: Entry[];
    try {
      entries = await load();
    } catch {
      if (run === latest) {
        showPicks();
        tools.hidden = false;
        say(
          "The full list couldn't be loaded, so these are our picks. Check your connection and try again.",
        );
      }
      return;
    } finally {
      clearTimeout(slow);
    }
    if (run !== latest) return;

    const worded = entries.filter(({ text }) =>
      words.every((word) => text.includes(word)),
    );
    // Each option says how many skills choosing it would show.
    for (const { input, count } of options) {
      if (count == null) continue;
      const wanted = { ...filters, [input.name]: input.value };
      count.textContent = number(
        worded.filter(({ skill }) => matches(skill, wanted)).length,
      );
    }
    if (idle) {
      showPicks();
      return;
    }

    const order: (a: Entry, b: Entry) => number =
      sort.value === "stars"
        ? (a, b) => b.skill.stars - a.skill.stars || byRating(a.skill, b.skill)
        : sort.value === "name"
          ? (a, b) => a.skill.name.localeCompare(b.skill.name, "en")
          : (a, b) => byRating(a.skill, b.skill);
    // Best first also puts skills named after the search ahead of those
    // that only mention it.
    const named = ({ name }: Entry) =>
      sort.value === "best" && words.every((word) => name.includes(word))
        ? 1
        : 0;
    found = worded
      .filter(({ skill }) => matches(skill, filters))
      .sort((a, b) => named(b) - named(a) || order(a, b))
      .map(({ skill }) => skill);

    list.replaceChildren();
    shown = 0;
    showMore();
    empty.hidden = found.length > 0;
    document.body.classList.add("is-searching");
    results.hidden = false;
    picks.hidden = true;
    tools.hidden = false;
    say(
      `${number(found.length)} matching ${found.length === 1 ? "skill" : "skills"}`,
    );
  };

  /* The page's address. */

  const saveToAddress = () => {
    const parameters = new URLSearchParams();
    const values = { q: search.value.trim(), ...readFilters() };
    for (const [name, value] of Object.entries(values)) {
      if (value !== "") parameters.set(name, value);
    }
    // A shared search keeps its order, whatever the other person's setting.
    const usual = preference("sort");
    if (
      sort.value !== usual ||
      (sort.value !== defaultOf("sort") && parameters.size > 0)
    ) {
      parameters.set("sort", sort.value);
    }
    const query = parameters.toString();
    history.replaceState(
      null,
      "",
      `${location.pathname}${query === "" ? "" : `?${query}`}${location.hash}`,
    );
  };
  const readFromAddress = () => {
    const parameters = new URLSearchParams(location.search);
    search.value = parameters.get("q") ?? "";
    for (const { input } of options) {
      if (parameters.get(input.name) === input.value) input.checked = true;
    }
    const usual = preference("sort");
    const order = parameters.get("sort");
    for (const option of sort.options) {
      // What "Clear all" goes back to.
      option.defaultSelected = option.value === usual;
    }
    sort.value = [...sort.options].some(({ value }) => value === order)
      ? (order ?? usual)
      : usual;
  };

  const changed = () => {
    saveToAddress();
    void update();
  };
  // Waits for a pause in typing, so the count is announced once.
  let timer: ReturnType<typeof setTimeout> | undefined;
  search.addEventListener("input", () => {
    clearTimeout(timer);
    timer = setTimeout(changed, 200);
  });
  for (const { input } of options) input.addEventListener("change", changed);
  sort.addEventListener("change", changed);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearTimeout(timer);
    changed();
  });
  form.addEventListener("reset", () => {
    clearTimeout(timer);
    // The fields are only cleared once this event is over. The button then
    // hides, so focus goes back to the search.
    setTimeout(() => {
      search.focus();
      changed();
    });
  });
  // A head start on the fetch: someone in the form is about to use it.
  form.addEventListener(
    "focusin",
    () => {
      load().catch(() => undefined);
    },
    { once: true },
  );

  readFromAddress();
  void update();
}
