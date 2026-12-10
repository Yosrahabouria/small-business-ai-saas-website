import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  ArrowUpRight,
  Bot,
  Briefcase,
  Check,
  Database,
  History,
  LayoutDashboard,
  Megaphone,
  Send,
  Settings,
  Sparkles,
  TrendingUp,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { IconTile } from "@/components/ui/primitives";
import { cn } from "@/utils/cn";

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

const SAMPLES = [
  {
    prompt: "Write a promo for our spring sale",
    response:
      "Spring Refresh Sale — 20% off all pastries this week only. Use code BLOOM at checkout. Want three social variants too?",
  },
  {
    prompt: "Summarize today's orders",
    response: "14 orders today, $1,286 revenue. Three awaiting pickup. Top seller: the garden toolkit.",
  },
  {
    prompt: "Automate invoice reminders",
    response:
      "Workflow created: Invoice overdue 3 days → send friendly reminder → notify you if unpaid after 7 days.",
  },
];

const CHART_VALUES = [18, 20, 19, 24, 26, 25, 30, 33, 32, 37, 41, 44];
const W = 320;
const H = 110;
const PAD = 6;
const POINTS: Array<[number, number]> = CHART_VALUES.map((value, index) => [
  PAD + (index * (W - PAD * 2)) / (CHART_VALUES.length - 1),
  H - PAD - (value / 50) * (H - PAD * 2),
]);

function smoothPath(points: Array<[number, number]>): string {
  return points.reduce((acc, [x, y], index) => {
    if (index === 0) return `M${x},${y}`;
    const [px, py] = points[index - 1];
    const cx = (px + x) / 2;
    return `${acc} C${cx},${py} ${cx},${y} ${x},${y}`;
  }, "");
}

/* ------------------------------------------------------------------ */
/* Pieces                                                              */
/* ------------------------------------------------------------------ */

function MiniChart() {
  const line = smoothPath(POINTS);
  const last = POINTS[POINTS.length - 1];
  const area = `${line} L${last[0]},${H} L${POINTS[0][0]},${H} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-28 w-full sm:h-32" role="img" aria-label="Hours saved per week, trending upward">
      <defs>
        <linearGradient id="sba-preview-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b82f6" stopOpacity="0.28" />
          <stop offset="1" stopColor="#3b82f6" stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map((fraction) => (
        <line
          key={fraction}
          x1={PAD}
          x2={W - PAD}
          y1={H * fraction}
          y2={H * fraction}
          stroke="#e2e8f0"
          strokeDasharray="3 4"
        />
      ))}
      <path d={area} fill="url(#sba-preview-area)" />
      <path
        d={line}
        fill="none"
        stroke="#2563eb"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1"
        strokeDashoffset="1"
        style={{ animation: "sba-draw 1.8s cubic-bezier(0.22,1,0.36,1) 0.4s forwards" }}
      />
      <circle cx={last[0]} cy={last[1]} r="4" fill="#ffffff" stroke="#2563eb" strokeWidth="2.5" />
    </svg>
  );
}

type Phase = "prompt" | "thinking" | "response" | "done";

function TypingAssistant() {
  const [sampleIndex, setSampleIndex] = useState(0);
  const [typed, setTyped] = useState<{ prompt: string; response: string; phase: Phase }>({
    prompt: "",
    response: "",
    phase: "prompt",
  });
  const cancelled = useRef(false);

  useEffect(() => {
    cancelled.current = false;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setTyped({ prompt: SAMPLES[0].prompt, response: SAMPLES[0].response, phase: "done" });
      return () => {
        cancelled.current = true;
      };
    }
    const run = async () => {
      let index = 0;
      while (!cancelled.current) {
        const sample = SAMPLES[index % SAMPLES.length];
        setSampleIndex(index % SAMPLES.length);
        setTyped({ prompt: "", response: "", phase: "prompt" });
        for (let i = 1; i <= sample.prompt.length && !cancelled.current; i += 1) {
          setTyped({ prompt: sample.prompt.slice(0, i), response: "", phase: "prompt" });
          await sleep(26);
        }
        await sleep(350);
        if (cancelled.current) break;
        setTyped({ prompt: sample.prompt, response: "", phase: "thinking" });
        await sleep(850);
        if (cancelled.current) break;
        setTyped({ prompt: sample.prompt, response: "", phase: "response" });
        for (let i = 1; i <= sample.response.length && !cancelled.current; i += 1) {
          setTyped({ prompt: sample.prompt, response: sample.response.slice(0, i), phase: "response" });
          await sleep(13);
        }
        setTyped({ prompt: sample.prompt, response: sample.response, phase: "done" });
        await sleep(3400);
        index += 1;
      }
    };
    void run();
    return () => {
      cancelled.current = true;
    };
  }, []);

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white">
      <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2.5">
        <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-navy-900 text-white">
          <Sparkles className="h-3.5 w-3.5" aria-hidden />
        </span>
        <span className="text-xs font-semibold text-navy-950">AI Assistant</span>
        <span className="ml-auto inline-flex items-center gap-1 text-[10px] font-medium text-emerald-600">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden />
          Online
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3 text-xs leading-relaxed">
        <div className="self-end max-w-[92%] rounded-xl rounded-tr-sm bg-navy-900 px-3 py-2 text-white">
          {typed.prompt}
          {typed.phase === "prompt" && (
            <span className="ml-0.5 inline-block h-3 w-[2px] translate-y-0.5 bg-brand-300 animate-blink" aria-hidden />
          )}
        </div>
        <div className="self-start max-w-[94%] rounded-xl rounded-tl-sm bg-slate-100 px-3 py-2 text-slate-700">
          {typed.phase === "thinking" ? (
            <span className="inline-flex items-center gap-1" aria-label="Thinking">
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  className="h-1.5 w-1.5 rounded-full bg-slate-400 animate-pulse"
                  style={{ animationDelay: `${dot * 160}ms` }}
                />
              ))}
            </span>
          ) : (
            <>
              {typed.response}
              {typed.phase === "response" && (
                <span className="ml-0.5 inline-block h-3 w-[2px] translate-y-0.5 bg-brand-500 animate-blink" aria-hidden />
              )}
            </>
          )}
        </div>
        <p className="mt-auto pt-1 text-[10px] text-slate-400">
          Sample {sampleIndex + 1} of {SAMPLES.length}
        </p>
      </div>
      <div className="border-t border-slate-100 p-2.5">
        <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-400">
          <span className="flex-1 truncate">Ask anything about your business…</span>
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-brand-600 text-white">
            <Send className="h-3 w-3" aria-hidden />
          </span>
        </div>
      </div>
    </div>
  );
}

const SIDEBAR: Array<{ icon: LucideIcon; label: string; active?: boolean }> = [
  { icon: LayoutDashboard, label: "Overview", active: true },
  { icon: Sparkles, label: "AI Tools" },
  { icon: History, label: "History" },
  { icon: Workflow, label: "Automations" },
  { icon: Briefcase, label: "Billing" },
  { icon: Settings, label: "Settings" },
];

function Kpi({ label, value, delta, icon: Icon, children }: { label: string; value: string; delta?: string; icon: LucideIcon; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="truncate text-[11px] font-medium text-slate-500">{label}</p>
        <Icon className="h-3.5 w-3.5 text-slate-400" aria-hidden />
      </div>
      <div className="mt-1 flex items-baseline gap-1.5">
        <span className="text-lg font-semibold tracking-tight text-navy-950 tabular-nums">{value}</span>
        {delta && <span className="text-[11px] font-medium text-emerald-600">{delta}</span>}
      </div>
      {children}
    </div>
  );
}

const WORKFLOW: Array<{ icon: LucideIcon; label: string }> = [
  { icon: Zap, label: "New lead" },
  { icon: Bot, label: "AI drafts reply" },
  { icon: Send, label: "Send follow-up" },
  { icon: Database, label: "Log to CRM" },
];

function WorkflowRow() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-medium text-slate-500">Automation · Lead follow-up</p>
        <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-100">
          Active
        </span>
      </div>
      <div className="mt-2.5 flex items-center overflow-x-auto scroll-x pb-0.5">
        {WORKFLOW.map((step, index) => (
          <div key={step.label} className="flex items-center">
            {index > 0 && (
              <span className="relative mx-1 h-px w-6 shrink-0 bg-slate-200" aria-hidden>
                <span className="absolute -top-[2px] left-0 h-[5px] w-[5px] rounded-full bg-brand-500 animate-flow" />
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 shadow-card">
              <step.icon className="h-3 w-3 text-brand-600" aria-hidden />
              {step.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Preview                                                             */
/* ------------------------------------------------------------------ */

export function DashboardPreview() {
  return (
    <div className="relative">
      <style>{`@keyframes sba-draw { to { stroke-dashoffset: 0; } }`}</style>
      <div
        className="pointer-events-none absolute -inset-x-8 -top-12 bottom-12 -z-10 rounded-[3rem] bg-linear-to-b from-brand-100/70 via-brand-50/40 to-transparent blur-2xl"
        aria-hidden
      />
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-float">
        <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
          <div className="flex gap-1.5" aria-hidden>
            <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
          </div>
          <p className="flex-1 truncate text-center text-xs font-medium text-slate-500">Small Business AI · Overview</p>
          <span className="rounded-md bg-navy-900 px-2 py-0.5 text-[10px] font-semibold text-white">Professional</span>
        </div>

        <div className="grid sm:grid-cols-[164px_1fr]">
          <aside className="hidden border-r border-slate-100 bg-slate-50/70 p-3 sm:block">
            <ul className="space-y-0.5">
              {SIDEBAR.map((item) => (
                <li
                  key={item.label}
                  className={cn(
                    "flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium",
                    item.active ? "bg-white text-navy-950 shadow-card ring-1 ring-slate-200" : "text-slate-500",
                  )}
                >
                  <item.icon className={cn("h-3.5 w-3.5", item.active ? "text-brand-600" : "text-slate-400")} aria-hidden />
                  {item.label}
                </li>
              ))}
            </ul>
            <div className="mt-6 rounded-lg border border-slate-200 bg-white p-2.5">
              <p className="text-[10px] font-medium text-slate-500">Generations</p>
              <p className="mt-0.5 text-sm font-semibold text-navy-950 tabular-nums">148 / 500</p>
              <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full w-[30%] rounded-full bg-brand-600" />
              </div>
            </div>
          </aside>

          <div className="space-y-3 p-3 sm:p-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Kpi label="Time saved" value="12.4h" delta="+18%" icon={TrendingUp} />
              <Kpi label="Generated" value="148" delta="+32%" icon={Megaphone}>
                <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full w-[30%] rounded-full bg-brand-600" />
                </div>
              </Kpi>
              <div className="col-span-2 sm:col-span-1">
                <Kpi label="Automations" value="6" delta="+2" icon={Workflow} />
              </div>
            </div>

            <div className="grid gap-3 xl:grid-cols-[1fr_224px]">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-medium text-slate-500">Hours saved per week</p>
                    <p className="text-sm font-semibold text-navy-950">Last 12 weeks</p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-100">
                    <ArrowUpRight className="h-3 w-3" aria-hidden />
                    2.4×
                  </span>
                </div>
                <div className="mt-2">
                  <MiniChart />
                </div>
              </div>
              <TypingAssistant />
            </div>

            <WorkflowRow />
          </div>
        </div>
      </div>

      <div className="absolute -bottom-5 -left-4 hidden items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 pr-4 shadow-float animate-float md:flex">
        <IconTile icon={Check} size="sm" className="bg-emerald-50 text-emerald-600 ring-emerald-100" />
        <div>
          <p className="text-xs font-semibold text-navy-950">Automation ran</p>
          <p className="text-[11px] text-slate-500">Invoice reminder · 2m ago</p>
        </div>
      </div>
      <div className="absolute -right-3 -top-4 hidden items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-float animate-float-slow md:flex">
        <TrendingUp className="h-4 w-4 text-emerald-600" aria-hidden />
        <span className="text-xs font-semibold text-navy-950">+32% email opens</span>
      </div>
    </div>
  );
}
