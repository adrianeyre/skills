/*!
 * Includes Stageshow's kit, Copyright (c) 2026 Benji Taylor (MIT), and icons
 * from Lucide (ISC). Their licences: site/demos/kit/LICENSE in
 * https://github.com/adrianeyre/skills and https://lucide.dev/license
 */
// The site's illustrations: scenes built with the Stageshow kit (kit/) and
// drawn wherever a page has `data-demo`. Each one is a picture to assistive
// technology, described by its label, and nothing in it can be focused.
import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import type { Theme } from "./kit/looks";
import { AgentsDemo } from "./agents";
import { FolderDemo } from "./folder";
import { SearchDemo } from "./search";
import "./demos.css";

const dark = matchMedia("(prefers-color-scheme: dark)");

function useTheme(): Theme {
  const [theme, setTheme] = useState<Theme>(dark.matches ? "dark" : "light");
  useEffect(() => {
    const change = () => {
      setTheme(dark.matches ? "dark" : "light");
    };
    dark.addEventListener("change", change);
    return () => {
      dark.removeEventListener("change", change);
    };
  }, []);
  return theme;
}

/**
 * The search demo plays once, for about nine seconds, so it can be stopped
 * (WCAG 2.2.2) and played again with the button the page puts under it.
 */
function Search({ button }: { button: HTMLButtonElement | null }) {
  const theme = useTheme();
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(true);
  useEffect(() => {
    if (button === null) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const show = () => {
      button.hidden = still.matches;
    };
    const press = () => {
      setPlaying((was) => !was);
      setRun((n) => n + 1);
    };
    show();
    still.addEventListener("change", show);
    button.addEventListener("click", press);
    return () => {
      still.removeEventListener("change", show);
      button.removeEventListener("click", press);
    };
  }, [button]);
  useEffect(() => {
    if (button !== null) {
      button.textContent = playing ? "Stop the demo" : "Play the demo";
    }
  }, [button, playing]);
  return (
    <SearchDemo
      key={run}
      theme={theme}
      playing={playing}
      onEnd={() => {
        setPlaying(false);
      }}
    />
  );
}

function Agents() {
  return <AgentsDemo theme={useTheme()} />;
}

function Folder() {
  return <FolderDemo theme={useTheme()} />;
}

for (const element of document.querySelectorAll<HTMLElement>("[data-demo]")) {
  const { demo } = element.dataset;
  createRoot(element).render(
    <StrictMode>
      {demo === "search" ? (
        <Search
          button={document.querySelector<HTMLButtonElement>("#demo-button")}
        />
      ) : demo === "agents" ? (
        <Agents />
      ) : (
        <Folder />
      )}
    </StrictMode>,
  );
}
