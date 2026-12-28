// The home page's hero: search this site for "test", choose a skill, and
// install it from the terminal. Laid out like Stageshow's hero-demo: a
// window off the right and bottom edges, with a terminal coming forward.
import type { Act } from "./kit/act";
import { Field } from "./kit/controls/Field";
import type { Theme } from "./kit/looks";
import { Collapse } from "./kit/motion/Collapse";
import { Icon } from "./kit/parts/Icon";
import { Row } from "./kit/parts/Row";
import { Stage } from "./kit/stage";
import { Bar, Caret, Prompt, Text, Window } from "./kit/window";
import { CategoryIcon } from "./category-icon";

interface State {
  focused: boolean;
  query: string;
  chosen: boolean;
  terminal: boolean;
  command: string;
  /** How many lines the install has printed. */
  printed: number;
}

const initial: State = {
  focused: false,
  query: "",
  chosen: false,
  terminal: false,
  command: "",
  printed: 0,
};

const command = "npx skills add anthropics/skills --skill webapp-testing";

const end: State = {
  focused: false,
  query: "test",
  chosen: true,
  terminal: true,
  command,
  printed: 2,
};

/** Real skills on this site, in the order the list shows them. */
const rows = [
  { name: "frontend-design", repo: "anthropics/skills", category: "design" },
  { name: "webapp-testing", repo: "anthropics/skills", category: "testing" },
  { name: "pdf", repo: "anthropics/skills", category: "documents" },
  {
    name: "test-driven-development",
    repo: "obra/superpowers",
    category: "testing",
  },
  {
    name: "property-based-testing",
    repo: "trailofbits/skills",
    category: "testing",
  },
];

async function script(a: Act<State>): Promise<void> {
  await a.wait(900);
  await a.click({ at: "search", x: 0.5, y: 0.6 });
  await a.set({ focused: true });
  await a.wait(250);
  await a.type("query", "test", { interval: 110 });
  await a.wait(700);
  await a.click({ at: "webapp-testing", x: 0.62, y: 0.55 });
  await a.set({ chosen: true, focused: false });
  await a.wait(350);
  await a.set({ terminal: true });
  await a.wait(500);
  await a.type("command", command, { interval: 32 });
  await a.wait(350);
  await a.set({ printed: 1 });
  await a.wait(600);
  await a.set({ printed: 2 });
}

export function SearchDemo({
  theme,
  playing,
  onEnd,
}: {
  theme: Theme;
  playing: boolean;
  onEnd: () => void;
}) {
  return (
    <Stage<State>
      width={560}
      height={400}
      compact={{ below: 500, width: 358, height: 340 }}
      fill
      initial={initial}
      poster={end}
      play="once"
      {...(playing && {
        script: async (a: Act<State>) => {
          await script(a);
          onEnd();
        },
      })}
      cursor={{ at: "rest" }}
      theme={theme}
      className="sd"
    >
      {(s) => (
        <>
          <Window
            url="skills.adrianeyre.co.uk"
            className="sd-window"
            receded={s.terminal}
          >
            <div className="sd-page">
              <div className="sd-side">
                {[52, 74, 60, 82, 48, 68, 78, 56].map((width, i) => (
                  <div key={width} className="sd-filter">
                    <Bar w={12} h={12} r={6} tone={i === 0 ? 5 : 3} />
                    <Bar w={width} h={7} tone={i === 0 ? 4 : 2} />
                  </div>
                ))}
              </div>
              <div className="sd-main">
                <Field
                  value={s.query}
                  placeholder="Search all skills"
                  focused={s.focused}
                  leading={<Icon name="search" size={14} />}
                  box={{ "data-target": "search", "data-cursor": "ibeam" }}
                />
                <div className="sd-list">
                  {rows.map(({ name, repo, category }) => (
                    <Collapse key={name} open={name.includes(s.query)}>
                      <Row
                        data-target={name}
                        data-cursor="hand"
                        selected={s.chosen && name === "webapp-testing"}
                        lead={
                          <span className="sd-tile">
                            <CategoryIcon category={category} />
                          </span>
                        }
                        title={<Text>{name}</Text>}
                        subtitle={<Text>{repo}</Text>}
                      />
                    </Collapse>
                  ))}
                </div>
              </div>
            </div>
          </Window>

          <Window
            chrome="terminal"
            title="my-project"
            className="sd-terminal"
            data-show={s.terminal}
          >
            <Prompt path="~/my-project">
              {s.command}
              {s.printed === 0 && <Caret still={s.command !== ""} />}
            </Prompt>
            <div className="sd-line ok" data-show={s.printed > 0}>
              ✓ Installed webapp-testing
            </div>
            <div className="sd-line dim" data-show={s.printed > 1}>
              Ready in Claude Code, Codex and Cursor
            </div>
          </Window>
          <span data-target="rest" className="sd-rest" />
        </>
      )}
    </Stage>
  );
}
