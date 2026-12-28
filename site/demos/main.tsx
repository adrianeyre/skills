/*!
 * Includes Stageshow's kit, Copyright (c) 2026 Benji Taylor (MIT), and icons
 * from Lucide (ISC). Their licences: site/demos/kit/LICENSE in
 * https://github.com/adrianeyre/skills and https://lucide.dev/license
 */
// The site's illustrations: scenes built with the Stageshow kit (kit/) and
// drawn wherever a page has `data-demo`. Each one is a picture to assistive
// technology, described by its label, and nothing in it can be focused.
import {
  type ReactNode,
  StrictMode,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { createRoot } from "react-dom/client";
import { changedEvent, preference } from "../browser/preferences";
import type { Theme } from "./kit/looks";
import { StillContext } from "./kit/reduced-motion";
import { AgentsDemo } from "./agents";
import { FolderDemo } from "./folder";
import { SearchDemo } from "./search";
import "./demos.css";

const dark = matchMedia("(prefers-color-scheme: dark)");

const still = matchMedia("(prefers-reduced-motion: reduce)");

/** Something the device and the settings decide between them, kept current. */
function useCurrent<T>(device: MediaQueryList, read: () => T): T {
  return useSyncExternalStore((change) => {
    device.addEventListener("change", change);
    addEventListener(changedEvent, change);
    return () => {
      device.removeEventListener("change", change);
      removeEventListener(changedEvent, change);
    };
  }, read);
}

const useTheme = () =>
  useCurrent(dark, (): Theme => {
    const mode = preference("mode");
    if (mode === "light" || mode === "dark") return mode;
    return dark.matches ? "dark" : "light";
  });

const useStill = () =>
  useCurrent(still, () => still.matches || preference("motion") === "reduce");

/** Settles everything in it when the settings ask for reduced motion. */
function Motion({ children }: { children: ReactNode }) {
  return <StillContext value={useStill()}>{children}</StillContext>;
}

/**
 * The search demo plays once, for about nine seconds, so it can be stopped
 * (WCAG 2.2.2) and played again with the button the page puts under it.
 */
function Search({ button }: { button: HTMLButtonElement | null }) {
  const theme = useTheme();
  const isStill = useStill();
  const [run, setRun] = useState(0);
  const [playing, setPlaying] = useState(true);
  useEffect(() => {
    if (button !== null) button.hidden = isStill;
  }, [button, isStill]);
  useEffect(() => {
    if (button === null) return;
    const press = () => {
      setPlaying((was) => !was);
      setRun((n) => n + 1);
    };
    button.addEventListener("click", press);
    return () => {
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
      <Motion>
        {demo === "search" ? (
          <Search
            button={document.querySelector<HTMLButtonElement>("#demo-button")}
          />
        ) : demo === "agents" ? (
          <Agents />
        ) : (
          <Folder />
        )}
      </Motion>
    </StrictMode>,
  );
}
