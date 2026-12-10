import { useMemo, useState } from "react";
import { ChevronDown, Copy, ExternalLink, History, Search, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Input, Select } from "@/components/ui/form";
import { ConfirmDialog, useToast } from "@/components/ui/overlays";
import { Badge, Button, Card, EmptyState, IconTile } from "@/components/ui/primitives";
import { RichText } from "@/components/ui/RichText";
import { copyToClipboard, formatDateTime, timeAgo } from "@/lib/format";
import { Link } from "@/lib/router";
import { useStore } from "@/lib/store";
import { getTool, inputSummary, TOOLS } from "@/lib/tools";

export function HistoryPage() {
  const store = useStore();
  const toast = useToast();
  const [query, setQuery] = useState("");
  const [toolFilter, setToolFilter] = useState("all");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const filtered = useMemo(
    () =>
      store.history.filter(
        (generation) =>
          (toolFilter === "all" || generation.toolId === toolFilter) &&
          (!query.trim() || `${generation.title} ${generation.output}`.toLowerCase().includes(query.trim().toLowerCase())),
      ),
    [store.history, query, toolFilter],
  );

  const clearAll = () => {
    store.clearHistory();
    setConfirmClear(false);
    setExpanded(null);
    toast.push({ variant: "success", title: "History cleared" });
  };

  const remove = () => {
    if (!confirmDelete) return;
    store.removeGeneration(confirmDelete);
    setConfirmDelete(null);
    toast.push({ variant: "success", title: "Generation deleted" });
  };

  const copy = async (text: string) => {
    const ok = await copyToClipboard(text);
    toast.push(
      ok
        ? { variant: "success", title: "Copied to clipboard" }
        : { variant: "error", title: "Couldn't copy", description: "Open the result and copy it manually." },
    );
  };

  return (
    <DashboardShell title="History" description="Everything you've generated, saved to your workspace.">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-navy-950">Generation history</h2>
          <p className="mt-1 text-sm text-slate-500">
            {store.history.length} saved generation{store.history.length === 1 ? "" : "s"}
            {store.history.some((generation) => generation.sample) && " · sample items are labelled"}
          </p>
        </div>
        {store.history.length > 0 && (
          <Button variant="secondary" size="sm" onClick={() => setConfirmClear(true)} icon={<Trash2 className="h-4 w-4" aria-hidden />}>
            Clear history
          </Button>
        )}
      </div>

      {store.history.length === 0 ? (
        <EmptyState
          className="mt-8"
          icon={History}
          title="Nothing here yet"
          description="Results from every tool are saved here so you can reuse and refine them."
          action={
            <Link to="/dashboard/tools" className="inline-flex h-10 items-center rounded-lg bg-navy-900 px-4 text-sm font-medium text-white hover:bg-navy-800">
              Open AI tools
            </Link>
          }
        />
      ) : (
        <>
          <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_220px]">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
              <Input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search titles and content" className="pl-9" aria-label="Search history" />
            </div>
            <Select value={toolFilter} onChange={(event) => setToolFilter(event.target.value)} aria-label="Filter by tool">
              <option value="all">All tools</option>
              {TOOLS.map((tool) => (
                <option key={tool.id} value={tool.id}>
                  {tool.name}
                </option>
              ))}
            </Select>
          </div>

          {filtered.length === 0 ? (
            <EmptyState
              className="mt-6"
              icon={Search}
              title="No matches"
              description="Try a different search term or tool filter."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setToolFilter("all");
                  }}
                  className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50"
                >
                  Reset filters
                </button>
              }
            />
          ) : (
            <ul className="mt-6 space-y-3">
              {filtered.map((generation) => {
                const tool = getTool(generation.toolId);
                const open = expanded === generation.id;
                const summary = tool ? inputSummary(tool, generation.inputs) : "";
                return (
                  <li key={generation.id}>
                    <Card className="overflow-hidden">
                      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:gap-4">
                        <button
                          type="button"
                          onClick={() => setExpanded(open ? null : generation.id)}
                          aria-expanded={open}
                          className="flex min-w-0 flex-1 items-center gap-3 text-left"
                        >
                          {tool && <IconTile icon={tool.icon} size="sm" className="bg-slate-50 text-slate-500 ring-slate-200" />}
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-navy-950">{generation.title}</span>
                            <span className="block truncate text-xs text-slate-500">
                              {tool?.name} · {timeAgo(generation.createdAt)} · {formatDateTime(generation.createdAt)}
                            </span>
                          </span>
                          <span className="hidden items-center gap-1.5 sm:flex">
                            {generation.sample && <Badge variant="outline">Sample</Badge>}
                            <Badge variant={generation.source === "ai" ? "success" : "warning"}>
                              {generation.source === "ai" ? "AI" : "Offline template"}
                            </Badge>
                          </span>
                          <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`} aria-hidden />
                        </button>
                        <div className="flex items-center gap-1 sm:ml-2">
                          <Button variant="ghost" size="sm" onClick={() => void copy(generation.output)} icon={<Copy className="h-4 w-4" aria-hidden />}>
                            Copy
                          </Button>
                          {tool && (
                            <Link
                              to={`/dashboard/tools/${tool.id}`}
                              className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100"
                            >
                              <ExternalLink className="h-4 w-4" aria-hidden />
                              Open
                            </Link>
                          )}
                          <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(generation.id)} aria-label="Delete generation" icon={<Trash2 className="h-4 w-4 text-rose-500" aria-hidden />} />
                        </div>
                      </div>
                      <div className={`grid transition-[grid-template-rows] duration-300 ease-out ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                        <div className="overflow-hidden">
                          <div className="border-t border-slate-100 bg-canvas/60 p-4 sm:p-5">
                            {summary && (
                              <p className="mb-3 text-xs font-medium text-slate-500">
                                Inputs: <span className="text-slate-700">{summary}</span>
                              </p>
                            )}
                            <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                              <RichText content={generation.output} />
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}

      <ConfirmDialog
        open={confirmClear}
        onClose={() => setConfirmClear(false)}
        onConfirm={clearAll}
        title="Clear your entire history?"
        description="All saved generations will be permanently removed. Your plan and usage are not affected."
        confirmLabel="Clear history"
        danger
      />
      <ConfirmDialog
        open={confirmDelete !== null}
        onClose={() => setConfirmDelete(null)}
        onConfirm={remove}
        title="Delete this generation?"
        description="It will be removed from your history permanently."
        confirmLabel="Delete"
        danger
      />
    </DashboardShell>
  );
}
