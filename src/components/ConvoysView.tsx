import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";
import type { ConvoyInfo } from "../api/types";

function ProgressBar({ progress, color }: { progress: number; color: string }) {
  return (
    <div className="h-2 bg-bg rounded-full overflow-hidden flex-1">
      <div
        className={`h-full rounded-full transition-all ${color}`}
        style={{ width: `${Math.min(progress * 100, 100)}%` }}
      />
    </div>
  );
}

function ConvoyCard({ convoy }: { convoy: ConvoyInfo }) {
  const statusColor = (() => {
    switch (convoy.status) {
      case "open": return "text-gt-green";
      case "closed": return "text-gt-cyan";
      case "staged_ready": return "text-gt-yellow";
      case "staged_warnings": return "text-gt-orange";
      default: return "text-gt-muted";
    }
  })();

  const barColor = (() => {
    if (convoy.progress >= 1) return "bg-gt-green";
    if (convoy.progress >= 0.7) return "bg-gt-cyan";
    if (convoy.progress >= 0.3) return "bg-gt-yellow";
    return "bg-gt-orange";
  })();

  const pct = Math.round(convoy.progress * 100);

  return (
    <div className="bg-surface border border-border rounded-lg p-3 space-y-2">
      <div className="flex items-center gap-2 text-xs">
        <span className="text-accent-dim">{convoy.id}</span>
        <span className="text-gt-bright font-semibold flex-1">{convoy.title}</span>
        <span className={`font-semibold ${statusColor}`}>{convoy.status}</span>
      </div>
      <div className="flex items-center gap-3 text-xs">
        <ProgressBar progress={convoy.progress} color={barColor} />
        <span className="text-gt-text whitespace-nowrap">
          {convoy.completed}/{convoy.total} ({pct}%)
        </span>
      </div>
      {convoy.workers.length > 0 && (
        <div className="flex gap-2 text-xs">
          <span className="text-gt-muted">Workers:</span>
          {convoy.workers.map((w) => (
            <span key={w.name} className={w.blocked ? "text-gt-red" : "text-gt-cyan"}>
              {w.name}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

export function ConvoysView() {
  const { data, isLoading } = useQuery({
    queryKey: ["convoys"],
    queryFn: api.convoys,
  });

  return (
    <div className="space-y-3">
      {data && (
        <div className="text-xs text-gt-muted">
          {data.total} convoys, {data.active} active
        </div>
      )}
      {isLoading && <div className="text-gt-muted p-4">Loading convoys...</div>}
      {data?.convoys.length === 0 && (
        <div className="text-gt-muted p-4 text-sm">
          No convoys. Create one with: gt convoy create "name" bead-id
        </div>
      )}
      <div className="space-y-2">
        {data?.convoys.map((c) => <ConvoyCard key={c.id} convoy={c} />)}
      </div>
    </div>
  );
}
