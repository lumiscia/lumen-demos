import type { Demo } from "@lumen-demos/tooling";

interface SidebarProps {
  readonly demos: readonly Demo[];
  readonly selected: string;
  readonly onSelect: (id: string) => void;
}

export function Sidebar({ demos, selected, onSelect }: SidebarProps) {
  return (
    <nav className="sidebar" aria-label="Compositions">
      <p className="sidebar-section">Compositions</p>
      {demos.map((demo) => (
        <a
          key={demo.id}
          href={`?demo=${demo.id}`}
          className="sidebar-row"
          aria-current={demo.id === selected ? "page" : undefined}
          onClick={(event) => {
            event.preventDefault();
            onSelect(demo.id);
          }}
        >
          <span className="sidebar-title">{demo.title}</span>
          <span className="sidebar-meta">{demo.id}</span>
        </a>
      ))}
    </nav>
  );
}
