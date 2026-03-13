import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "../api/client";

export function BeadsView() {
  const [filter, setFilter] = useState("");
  const [showSpawn, setShowSpawn] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["beads", filter],
    queryFn: () => api.beads(filter || undefined),
  });

  const statusColor = (s: string) => {
    switch (s) {
      case "in_progress": return "text-gt-cyan";
      case "closed": return "text-gt-green";
      case "blocked": return "text-gt-red";
      default: return "text-gt-muted";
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

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <input
          type="text"
          placeholder="Filter beads..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="bg-surface border border-border rounded px-3 py-1.5 text-xs text-gt-text placeholder:text-gt-muted focus:outline-none focus:border-accent w-64"
        />
        <button
          onClick={() => setShowSpawn(true)}
          className="px-3 py-1.5 text-xs bg-accent/15 text-accent rounded hover:bg-accent/25 transition-colors"
        >
          Spawn Agent
        </button>
        {data && (
          <div className="text-xs text-gt-muted flex gap-3">
            <span>{data.total} beads</span>
            {Object.entries(data.by_status).map(([status, count]) => (
              <span key={status}>
                <span className={statusColor(status)}>{count}</span> {status}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="bg-surface border border-border rounded-lg overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-accent text-left border-b border-border">
              <th className="p-2 font-semibold">ID</th>
              <th className="p-2 font-semibold">P</th>
              <th className="p-2 font-semibold">Status</th>
              <th className="p-2 font-semibold">Type</th>
              <th className="p-2 font-semibold">Title</th>
              <th className="p-2 font-semibold">Rig</th>
              <th className="p-2 font-semibold">Assignee</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={7} className="p-4 text-gt-muted">Loading...</td>
              </tr>
            )}
            {data?.beads.map((b) => (
              <tr key={b.id} className="border-t border-border/30 hover:bg-bg/50">
                <td className="p-2 text-accent-dim">{b.id}</td>
                <td className={`p-2 ${priorityColor(b.priority)}`}>P{b.priority}</td>
                <td className={`p-2 font-semibold ${statusColor(b.status)}`}>{b.status}</td>
                <td className="p-2 text-gt-muted">{b.issue_type}</td>
                <td className="p-2 text-gt-text">{b.title}</td>
                <td className="p-2 text-gt-purple">{b.rig}</td>
                <td className="p-2 text-gt-cyan">{b.assignee ?? "\u2014"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showSpawn && (
        <SpawnDialog
          onClose={() => setShowSpawn(false)}
          onSuccess={() => {
            setShowSpawn(false);
            queryClient.invalidateQueries({ queryKey: ["beads"] });
            queryClient.invalidateQueries({ queryKey: ["dashboard"] });
          }}
        />
      )}
    </div>
  );
}

function SpawnDialog({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [rig, setRig] = useState("");
  const [task, setTask] = useState("");
  const [status, setStatus] = useState("");

  const createAndSpawn = useMutation({
    mutationFn: async () => {
      if (!rig || !task) throw new Error("Rig and task are required");
      const bead = await api.createBead({ rig, title: task });
      if (!bead.success) throw new Error(bead.message);
      const spawn = await api.spawn({ rig, bead_id: bead.message });
      if (!spawn.success) throw new Error(`Created ${bead.message}, spawn failed: ${spawn.message}`);
      return bead.message;
    },
    onSuccess: (id) => {
      setStatus(`Spawned: ${id} in ${rig}`);
      setTimeout(onSuccess, 1000);
    },
    onError: (err: Error) => {
      setStatus(err.message);
    },
  });

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
      <div className="bg-surface border-2 border-accent rounded-lg w-96 p-4 space-y-4">
        <h2 className="text-accent font-bold text-sm">Spawn Agent (gt sling)</h2>

        <div className="space-y-3">
          <div>
            <label className="text-gt-muted text-xs block mb-1">Rig</label>
            <input
              type="text"
              value={rig}
              onChange={(e) => setRig(e.target.value)}
              placeholder="rig name"
              className="w-full bg-bg border border-border rounded px-3 py-1.5 text-xs text-gt-text placeholder:text-gt-muted focus:outline-none focus:border-accent"
              autoFocus
            />
          </div>
          <div>
            <label className="text-gt-muted text-xs block mb-1">Task</label>
            <input
              type="text"
              value={task}
              onChange={(e) => setTask(e.target.value)}
              placeholder="describe the task"
              className="w-full bg-bg border border-border rounded px-3 py-1.5 text-xs text-gt-text placeholder:text-gt-muted focus:outline-none focus:border-accent"
            />
          </div>
        </div>

        {status && (
          <div className="text-xs text-gt-yellow bg-bg rounded p-2">{status}</div>
        )}

        <div className="flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-3 py-1.5 text-xs text-gt-muted hover:text-gt-text transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => createAndSpawn.mutate()}
            disabled={createAndSpawn.isPending}
            className="px-3 py-1.5 text-xs bg-accent/20 text-accent rounded hover:bg-accent/30 transition-colors disabled:opacity-50"
          >
            {createAndSpawn.isPending ? "Spawning..." : "Spawn"}
          </button>
        </div>
      </div>
    </div>
  );
}
