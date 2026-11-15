import { useMemo, useState } from "react";
import { timeline } from "@lumen-demos/tooling";
import { demos } from "./library.js";
import { duration } from "./lib/time.js";
import { Header } from "./components/Header.js";
import { Sidebar } from "./components/Sidebar.js";
import { Viewer, modes } from "./components/Viewer.js";
import type { Mode } from "./components/Viewer.js";

function param(name: string): string | null {
  return new URLSearchParams(location.search).get(name);
}

function remember(name: string, value: string) {
  const params = new URLSearchParams(location.search);
  params.set(name, value);
  params.delete("frame");
  history.replaceState(null, "", `?${params}`);
}

export function App() {
  const [selected, setSelected] = useState(param("demo"));
  const [mode, setMode] = useState<Mode>(
    () => modes.find((entry) => entry.id === param("mode"))?.id ?? "split",
  );
  const demo = demos.find((entry) => entry.id === selected) ?? demos[0];
  const built = useMemo(() => {
    const composition = demo?.create().toJSON();
    return composition && { composition, time: timeline(composition) };
  }, [demo]);
  if (!demo || !built) return null;
  const { composition, time } = built;

  const choose = (id: string) => {
    setSelected(id);
    remember("demo", id);
    scrollTo({ top: 0 });
  };
  const chooseMode = (next: Mode) => {
    setMode(next);
    remember("mode", next);
  };

  return (
    <div className="page">
      <Header />
      <div className="band">
        <div className="column">
          <aside className="sidebar-wrap">
            <Sidebar demos={demos} selected={demo.id} onSelect={choose} />
          </aside>
          <main className="content">
            <div className="intro">
              <p className="eyebrow">{demo.id}</p>
              <h1>{demo.title}</h1>
              <p className="lede">{demo.description}</p>
            </div>
            <dl className="specs">
              <div>
                <dt>Resolution</dt>
                <dd>
                  {time.width}×{time.height}
                </dd>
              </div>
              <div>
                <dt>Frame rate</dt>
                <dd>{time.fps} fps</dd>
              </div>
              <div>
                <dt>Length</dt>
                <dd>{duration(time.frames, time.fps)}</dd>
              </div>
              <div>
                <dt>Frames</dt>
                <dd>{time.frames.toLocaleString("en-US")}</dd>
              </div>
            </dl>
            <Viewer
              key={demo.id}
              demo={demo}
              composition={composition}
              time={time}
              mode={mode}
              onMode={chooseMode}
            />
          </main>
        </div>
      </div>
    </div>
  );
}
