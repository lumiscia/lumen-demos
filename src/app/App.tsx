import { useMemo, useState } from "react";
import { timeline } from "@lumen-demos/tooling";
import { demos } from "./library.js";
import { Viewer } from "./components/Viewer.js";

export function App() {
  const [selected, setSelected] = useState(new URLSearchParams(location.search).get("demo"));
  const demo = demos.find((entry) => entry.id === selected) ?? demos[0];
  const built = useMemo(() => {
    const composition = demo?.create().toJSON();
    return composition && { composition, time: timeline(composition) };
  }, [demo]);
  if (!demo || !built) return null;
  const { composition, time } = built;
  const choose = (id: string) => {
    setSelected(id);
    history.replaceState(null, "", `?demo=${id}`);
  };
  return (
    <main>
      <header>
        <a href="/" className="wordmark">
          Lumen<span> / demos</span>
        </a>
        <a href="https://github.com/lumiscia/lumen-oss">Source ↗</a>
      </header>
      <div className="workspace">
        <nav aria-label="Demos">
          {demos.map((entry, index) => (
            <button
              key={entry.id}
              type="button"
              aria-current={entry.id === demo.id ? "page" : undefined}
              onClick={() => choose(entry.id)}
            >
              <span>{String(index + 1).padStart(2, "0")}</span>
              {entry.title}
            </button>
          ))}
        </nav>
        <article>
          <div className="film-heading">
            <div>
              <h1>{demo.title}</h1>
              <p>{demo.description}</p>
            </div>
            <span className="format">
              {Math.round(time.frames / time.fps)}s · {time.fps}fps · {time.height}p
            </span>
          </div>
          <Viewer key={demo.id} demo={demo} composition={composition} time={time} />
        </article>
      </div>
    </main>
  );
}
