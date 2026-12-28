// One skill, every agent: a SKILL.md with a line to each agent that reads it.
import type { Theme } from "./kit/looks";
import { Connector } from "./kit/motion/Connector";
import { Stage } from "./kit/stage";
import { Bar } from "./kit/window";

const agents = ["Claude", "Codex", "Cursor", "Gemini CLI", "GitHub Copilot"];

export function AgentsDemo({ theme }: { theme: Theme }) {
  return (
    <Stage width={320} height={196} theme={theme} className="ad">
      {(_, rect) => {
        const file = rect("file");
        const from = {
          x: file.x + file.width,
          y: file.y + file.height / 2,
        };
        return (
          <>
            <div className="ad-file" data-target="file">
              <div className="ad-name">SKILL.md</div>
              {[66, 52, 70, 40].map((width) => (
                <Bar key={width} w={width} h={6} tone={3} />
              ))}
            </div>
            <div className="ad-agents">
              {agents.map((agent) => (
                <div key={agent} className="ad-agent" data-target={agent}>
                  {agent}
                </div>
              ))}
            </div>
            {file.width > 0 &&
              agents.map((agent) => {
                const to = rect(agent);
                return (
                  <Connector
                    key={agent}
                    show
                    route="curve"
                    dots="end"
                    from={from}
                    to={{ x: to.x, y: to.y + to.height / 2 }}
                  />
                );
              })}
          </>
        );
      }}
    </Stage>
  );
}
