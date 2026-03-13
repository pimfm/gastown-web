import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import type { RigSummary, BeadSummary, InfraStatus } from "../api/types";

function StatCard({
  label,
  value,
  suffix,
  color,
}: {
  label: string;
  value: string | number;
  suffix?: string;
  color: string;
}) {
  return (
    <div className="bg-surface border border-border rounded-lg p-3">
      <div className="text-gt-muted text-xs mb-1">{label}</div>
      <div className="flex items-baseline gap-1.5">
        <span className={`text-lg font-bold ${color}`}>{value}</span>
        {suffix && <span className="text-gt-muted text-xs">{suffix}</span>}
      </div>
    </div>
  );
}

function RigTable({ rigs }: { rigs: RigSummary[] }) {
  if (rigs.length === 0) {
    return <p className="text-gt-muted text-sm p-3">No rigs registered</p>;
  }
  return (
    <table className="w-full text-xs">
      <thead>
        <tr className="text-accent text-left">
          <th className="p-2 font-semibold">Rig</th>
          <th className="p-2 font-semibold">Polecats</th>
          <th className="p-2 font-semibold">Crew</th>
          <th className="p-2 font-semibold">Wit</th>
          <th className="p-2 font-semibold">Ref</th>
          <th className="p-2 font-semibold">Hooks</th>
        </tr>
      </thead>
      <tbody>
        {rigs.map((r) => (
          <tr key={r.name} className="border-t border-border/50 hover:bg-bg/50">
            <td className="p-2 text-gt-bright font-semibold">{r.name}</td>
            <td className={`p-2 ${r.polecats > 0 ? "text-gt-green" : "text-gt-muted"}`}>
              {r.polecats}
            </td>
            <td className="p-2 text-gt-muted">{r.crews}</td>
            <td className={`p-2 ${r.has_witness ? "text-gt-green" : "text-gt-muted"}`}>
              {r.has_witness ? "Y" : "N"}
            </td>
            <td className={`p-2 ${r.has_refinery ? "text-gt-green" : "text-gt-muted"}`}>
              {r.has_refinery ? "Y" : "N"}
            </td>
            <td className={`p-2 ${r.hooks_active > 0 ? "text-gt-yellow" : "text-gt-muted"}`}>
              {r.hooks_active}/{r.hooks_total}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function InfraPanel({ infra, overseer }: { infra: InfraStatus; overseer: string }) {
  const svc = (name: string, running: boolean, extra?: string) => (
    <div className="flex items-center gap-2 py-1" key={name}>
      <span className={`text-sm ${running ? "text-gt-green" : "text-gt-muted"}`}>
        {running ? "\u25CF" : "\u25CB"}
      </span>
      <span className="text-gt-text w-20">{name}</span>
      <span className={`font-semibold ${running ? "text-gt-green" : "text-gt-muted"}`}>
        {running ? "running" : "stopped"}
      </span>
      {extra && <span className="text-gt-muted ml-1">{extra}</span>}
    </div>
  );

  return (
    <div className="space-y-1 p-3 text-xs">
      {svc("Daemon", infra.daemon_running)}
      {svc("Dolt", infra.dolt_running, infra.dolt_port ? `port ${infra.dolt_port}` : undefined)}
      {svc("Tmux", infra.tmux_running, `${infra.tmux_sessions} sessions`)}
      <div className="mt-3 pt-2 border-t border-border/50 space-y-1">
        <div className="flex gap-2">
          <span className="text-gt-muted">Overseer:</span>
          <span className="text-gt-bright">{overseer || "none"}</span>
        </div>
        <div className="flex gap-2">
          <span className="text-gt-muted">Workspace:</span>
          <span className="text-accent-dim truncate">{infra.workspace || "not found"}</span>
        </div>
      </div>
    </div>
  );
}

function BeadList({ beads }: { beads: BeadSummary[] }) {
  const statusStyle = (s: string) => {
    switch (s) {
      case "in_progress": return "text-gt-cyan";
      case "closed": return "text-gt-green";
      case "blocked": return "text-gt-red";
      default: return "text-gt-muted";
    }
  };
  const statusIcon = (s: string) => {
    switch (s) {
      case "in_progress": return "\u25C9";
      case "closed": return "\u2713";
      case "blocked": return "\u2717";
      default: return "\u25CB";
    }
  };
  const priorityColor = (p: number) => {
    switch (p) {
      case 0: return "text-gt-red";
      case 1: return "text-gt-orange";
      case 2: return "text-gt-yellow";
      default: return "text-gt-muted";
    }
  };

  if (beads.length === 0) {
    return <p className="text-gt-muted text-sm p-3">No beads found</p>;
  }

  return (
    <div className="space-y-0.5 p-2 text-xs">
      {beads.map((b) => (
        <div key={b.id} className="flex items-center gap-2 py-0.5 hover:bg-bg/50 px-1 rounded">
          <span className={statusStyle(b.status)}>{statusIcon(b.status)}</span>
          <span className={priorityColor(b.priority)}>P{b.priority}</span>
          <span className="text-accent-dim w-24 truncate">{b.id}</span>
          <span className="text-gt-purple w-20 truncate">{b.rig}</span>
          <span className="text-gt-text flex-1 truncate">{b.title}</span>
          {b.assignee && <span className="text-gt-cyan">{b.assignee}</span>}
        </div>
      ))}
    </div>
  );
}

export function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: api.dashboard,
  });

  if (isLoading || !data) {
    return <div className="text-gt-muted p-8">Loading dashboard...</div>;
  }

  const s = data.stats;

  return (
    <div className="space-y-4">
      {/* Stat cards */}
      <div className="grid grid-cols-5 gap-3">
        <StatCard label="Rigs" value={s.rigs} color="text-gt-cyan" />
        <StatCard
          label="Agents"
          value={`${s.agents_running}/${s.agents_total}`}
          suffix="running"
          color={s.agents_running > 0 ? "text-gt-green" : "text-gt-muted"}
        />
        <StatCard
          label="Polecats"
          value={s.polecats}
          suffix={`${s.active_hooks} hooks`}
          color="text-gt-purple"
        />
        <StatCard
          label="Beads"
          value={`${s.beads_in_progress}/${s.beads_total}`}
          suffix={`${s.beads_open} open`}
          color="text-accent"
        />
        <StatCard
          label="Mail"
          value={s.unread_mail}
          suffix="unread"
          color={s.unread_mail > 0 ? "text-gt-yellow" : "text-gt-muted"}
        />
      </div>

      {/* Rig overview + Infrastructure */}
      <div className="grid grid-cols-5 gap-3">
        <div className="col-span-3 bg-surface border border-border rounded-lg">
          <div className="px-3 py-2 border-b border-border text-accent font-semibold text-xs">
            Rigs
          </div>
          <RigTable rigs={data.rigs} />
        </div>
        <div className="col-span-2 bg-surface border border-border rounded-lg">
          <div className="px-3 py-2 border-b border-border text-accent font-semibold text-xs">
            Infrastructure
          </div>
          <InfraPanel infra={data.infrastructure} overseer={data.overseer} />
        </div>
      </div>

      {/* Recent beads */}
      <div className="bg-surface border border-border rounded-lg">
        <div className="px-3 py-2 border-b border-border text-accent font-semibold text-xs">
          Recent Beads
        </div>
        <BeadList beads={data.recent_beads} />
      </div>
    </div>
  );
}
