import { useState } from "react";
import { ArrowUpRight, Search } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Input } from "@/components/ui/form";
import { Card, EmptyState, IconTile } from "@/components/ui/primitives";
import { Link } from "@/lib/router";
import { TOOLS } from "@/lib/tools";

export function ToolsPage() {
  const [query, setQuery] = useState("");
  const filtered = TOOLS.filter((tool) =>
    `${tool.name} ${tool.short} ${tool.description}`.toLowerCase().includes(query.trim().toLowerCase()),
  );

  return (
    <DashboardShell title="AI tools" description="Choose a tool, answer a few questions, generate.">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-navy-950">All AI tools</h2>
          <p className="mt-1 text-sm text-slate-500">Six focused assistants, one workspace. Results are saved to your history.</p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search tools"
            className="pl-9"
            aria-label="Search tools"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          className="mt-8"
          icon={Search}
          title="No tools match that search"
          description="Try a different keyword — or browse all six tools."
          action={
            <button
              type="button"
              onClick={() => setQuery("")}
              className="inline-flex h-10 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-800 hover:bg-slate-50"
            >
              Clear search
            </button>
          }
        />
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((tool) => (
            <Card key={tool.id} hover className="group flex h-full flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <IconTile
                  icon={tool.icon}
                  size="lg"
                  className="transition-colors duration-200 group-hover:bg-navy-900 group-hover:text-white group-hover:ring-navy-900"
                />
                <ArrowUpRight className="h-5 w-5 text-slate-300 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-600" aria-hidden />
              </div>
              <h3 className="mt-5 text-lg font-semibold text-navy-950">{tool.name}</h3>
              <p className="mt-1 text-xs font-medium text-brand-700">{tool.short}</p>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{tool.description}</p>
              <Link
                to={`/dashboard/tools/${tool.id}`}
                className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-semibold text-brand-700 transition-colors hover:text-brand-600"
              >
                Open tool
                <ArrowUpRight className="h-4 w-4" aria-hidden />
              </Link>
            </Card>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
