// What's in a skill: the pdf skill's folder, where Claude Code looks for it.
import { FileCode, FileText, Folder } from "lucide-react";
import type { Theme } from "./kit/looks";
import { Row } from "./kit/parts/Row";
import { Stage } from "./kit/stage";
import { Bar, Text, Window } from "./kit/window";

const files = [
  {
    name: "SKILL.md",
    what: "What the skill does, and when to use it",
    icon: <FileText size={18} />,
  },
  {
    name: "FORMS.md",
    what: "More detail, read only when it's needed",
    icon: <FileText size={18} />,
  },
  {
    name: "scripts",
    what: "Programs the agent can run",
    icon: <FileCode size={18} />,
  },
];

export function FolderDemo({ theme }: { theme: Theme }) {
  return (
    <Stage
      width={640}
      height={250}
      compact={{ below: 520, width: 358, height: 250 }}
      fill
      theme={theme}
      className="fd"
    >
      {(_, _rect, layout) => (
        <Window
          title="pdf"
          className="fd-window"
          {...(layout === "wide" && {
            sidebarWidth: 170,
            sidebar: (
              <div className="fd-side">
                <div className="fd-folder" data-selected>
                  <Folder size={15} />
                  pdf
                </div>
                {[64, 88, 52, 76].map((width) => (
                  <div key={width} className="fd-folder">
                    <Bar w={15} h={13} r={3} tone={3} />
                    <Bar w={width} h={7} tone={2} />
                  </div>
                ))}
              </div>
            ),
          })}
        >
          <div className="fd-files">
            {files.map(({ name, what, icon }, i) => (
              <Row
                key={name}
                selected={i === 0}
                lead={<span className="fd-icon">{icon}</span>}
                title={<Text>{name}</Text>}
                subtitle={<Text>{what}</Text>}
              />
            ))}
          </div>
        </Window>
      )}
    </Stage>
  );
}
