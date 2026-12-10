import { OverviewPage } from "./OverviewPage";
import { ToolsPage } from "./ToolsPage";
import { WorkspacePage } from "./WorkspacePage";
import { HistoryPage } from "./HistoryPage";
import { BillingPage } from "./BillingPage";
import { SettingsPage } from "./SettingsPage";
import { NotFoundPage } from "@/pages/NotFound";

const TOOLS_PREFIX = "/dashboard/tools/";

export function DashboardRouter({ path }: { path: string }) {
  if (path === "/dashboard") return <OverviewPage />;
  if (path === "/dashboard/tools") return <ToolsPage />;
  if (path.startsWith(TOOLS_PREFIX)) return <WorkspacePage toolId={path.slice(TOOLS_PREFIX.length)} />;
  if (path === "/dashboard/history") return <HistoryPage />;
  if (path === "/dashboard/billing") return <BillingPage />;
  if (path === "/dashboard/settings") return <SettingsPage />;
  return <NotFoundPage />;
}
