import { useState } from "react";
import { Dashboard } from "./components/Dashboard";
import { AgentsView } from "./components/AgentsView";
import { ConvoysView } from "./components/ConvoysView";
import { BeadsView } from "./components/BeadsView";
import { ReposView } from "./components/ReposView";

const TABS = ["Dashboard", "Agents", "Convoys", "Beads", "Repos"] as const;

export default function App() {
  const [tab, setTab] = useState(0);

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      {/* Header */}
      <header className="flex items-center border-b border-border px-4 h-11 shrink-0">
        <span className="text-accent font-bold mr-2">GAS TOWN</span>
        <span className="text-accent-dim text-xs mr-6">WEB</span>
        <nav className="flex gap-1">
          {TABS.map((name, i) => (
            <button
              key={name}
              onClick={() => setTab(i)}
              className={`px-3 py-1.5 text-xs rounded transition-colors ${
                tab === i
                  ? "bg-accent/15 text-accent font-semibold"
                  : "text-gt-muted hover:text-gt-text hover:bg-surface"
              }`}
            >
              <span className="text-accent-dim mr-1">{i + 1}</span>
              {name}
            </button>
          ))}
        </nav>
      </header>

      {/* Body */}
      <main className="flex-1 overflow-auto p-4">
        {tab === 0 && <Dashboard />}
        {tab === 1 && <AgentsView />}
        {tab === 2 && <ConvoysView />}
        {tab === 3 && <BeadsView />}
        {tab === 4 && <ReposView />}
      </main>
    </div>
  );
}
