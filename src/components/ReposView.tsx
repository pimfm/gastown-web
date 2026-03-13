import { useQuery } from "@tanstack/react-query";
import { api } from "../api/client";

export function ReposView() {
  const { data, isLoading } = useQuery({
    queryKey: ["repos"],
    queryFn: api.repos,
  });

  return (
    <div className="space-y-3">
      {data && (
        <div className="text-xs text-gt-muted">
          {data.total} repositories, {data.dirty} modified
        </div>
      )}

      <div className="bg-surface border border-border rounded-lg overflow-hidden">
        <table className="w-full text-xs">
          <thead>
            <tr className="text-accent text-left border-b border-border">
              <th className="p-2 font-semibold">Repository</th>
              <th className="p-2 font-semibold">Branch</th>
              <th className="p-2 font-semibold">Status</th>
              <th className="p-2 font-semibold">Sync</th>
              <th className="p-2 font-semibold">Last Commit</th>
              <th className="p-2 font-semibold">Path</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={6} className="p-4 text-gt-muted">Loading...</td>
              </tr>
            )}
            {data?.repos.map((r) => {
              const sync = (() => {
                if (r.ahead > 0 && r.behind > 0) return `+${r.ahead} -${r.behind}`;
                if (r.ahead > 0) return `+${r.ahead}`;
                if (r.behind > 0) return `-${r.behind}`;
                return "synced";
              })();
              const syncColor =
                r.ahead > 0 || r.behind > 0 ? "text-gt-orange" : "text-gt-muted";

              return (
                <tr key={r.path} className="border-t border-border/30 hover:bg-bg/50">
                  <td className="p-2 text-gt-bright font-semibold">{r.name}</td>
                  <td className="p-2 text-gt-purple">{r.branch}</td>
                  <td className={`p-2 font-semibold ${r.dirty ? "text-gt-yellow" : "text-gt-green"}`}>
                    {r.dirty ? "modified" : "clean"}
                  </td>
                  <td className={`p-2 ${syncColor}`}>{sync}</td>
                  <td className="p-2 text-gt-muted truncate max-w-xs">{r.last_commit}</td>
                  <td className="p-2 text-accent-dim truncate max-w-xs">{r.path}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
