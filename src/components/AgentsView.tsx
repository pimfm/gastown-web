import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";

export function AgentsView() {
  const [filter, setFilter] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["agents", filter],
    queryFn: () => api.agents(filter || undefined),
  });

  const stateColor = (s: string | null) => {
    switch (s) {
      case "active":
      case "working":
        return "text-gt-green";
      case "stuck":
        return "text-gt-yellow";
      case "idle":
        return "text-gt-muted";
      default:
        return "text-gt-text";
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <input
          type="text"
          placeholder="Filter agents..."
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="bg-surface border border-border rounded px-3 py-1.5 text-xs text-gt-text placeholder:text-gt-muted focus:outline-none focus:border-accent w-64"
        />
        {data && (
          <div className="text-xs text-gt-muted">
            {data.total} total, {data.running} running, {data.with_work} working
          </div>
        )}
      </div>

      <div className="bg-surface border border-border rounded-lg overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-accent text-left border-b border-border">
              <th className="p-2 font-semibold">Name</th>
              <th className="p-2 font-semibold">Address</th>
              <th className="p-2 font-semibold">Role</th>
              <th className="p-2 font-semibold">State</th>
              <th className="p-2 font-semibold">Run</th>
              <th className="p-2 font-semibold">Work</th>
              <th className="p-2 font-semibold">Runtime</th>
              <th className="p-2 font-semibold">Hook Bead</th>
              <th className="p-2 font-semibold">Mail</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={9} className="p-4 text-gt-muted">Loading...</td>
              </tr>
            )}
            {data?.agents.map((a) => (
              <tr key={a.address} className="border-t border-border/30 hover:bg-bg/50">
                <td className="p-2 text-gt-bright">{a.name}</td>
                <td className="p-2 text-accent-dim">{a.address}</td>
                <td className="p-2 text-gt-purple">{a.role ?? "\u2014"}</td>
                <td className={`p-2 font-semibold ${stateColor(a.state)}`}>
                  {a.state ?? "\u2014"}
                </td>
                <td className={`p-2 ${a.running ? "text-gt-green" : "text-gt-muted"}`}>
                  {a.running ? "Y" : "N"}
                </td>
                <td className={`p-2 ${a.has_work ? "text-gt-cyan" : "text-gt-muted"}`}>
                  {a.has_work ? "Y" : "\u2014"}
                </td>
                <td className="p-2 text-gt-muted">{a.runtime ?? "\u2014"}</td>
                <td className={`p-2 ${a.hook_bead ? "text-gt-cyan" : "text-gt-muted"}`}>
                  {a.hook_bead ?? "\u2014"}
                </td>
                <td className={`p-2 ${a.unread_mail > 0 ? "text-gt-yellow" : "text-gt-muted"}`}>
                  {a.unread_mail > 0 ? a.unread_mail : "\u2014"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
