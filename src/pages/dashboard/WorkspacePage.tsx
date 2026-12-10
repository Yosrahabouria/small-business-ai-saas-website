import { useEffect, useRef, useState } from "react";
import { AlertCircle, ArrowLeft, Copy, Download, Info, RefreshCw, RotateCcw, Sparkles, Wand2 } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { useToast } from "@/components/ui/overlays";
import { Alert, Badge, Button, Card, EmptyState, IconTile } from "@/components/ui/primitives";
import { RichText } from "@/components/ui/RichText";
import { aiEndpointConfigured, generate, type GenerateResult } from "@/lib/ai";
import { useAuth } from "@/lib/auth";
import { copyToClipboard, downloadText, nextPeriodLabel, slugify, uid, wordCount } from "@/lib/format";
import { Link } from "@/lib/router";
import { useStore } from "@/lib/store";
import { defaultInputs, getTool, type Tool } from "@/lib/tools";
import type { Generation } from "@/lib/types";

type Status = "idle" | "loading" | "success" | "error";

export function WorkspacePage({ toolId }: { toolId: string }) {
  const tool = getTool(toolId);
  if (!tool) {
    return (
      <DashboardShell title="Tool not found">
        <EmptyState
          icon={AlertCircle}
          title="That tool doesn't exist"
          description="It may have been renamed. Browse the full list to find what you need."
          action={
            <Link to="/dashboard/tools" className="inline-flex h-10 items-center rounded-lg bg-navy-900 px-4 text-sm font-medium text-white hover:bg-navy-800">
              Browse AI tools
            </Link>
          }
        />
      </DashboardShell>
    );
  }
  return <Workspace key={tool.id} tool={tool} />;
}

function Workspace({ tool }: { tool: Tool }) {
  const { accessToken } = useAuth();
  const store = useStore();
  const toast = useToast();

  const [inputs, setInputs] = useState<Record<string, string>>(() => defaultInputs(tool));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastInputs, setLastInputs] = useState<Record<string, string> | null>(null);
  const [copied, setCopied] = useState(false);

  const endpointConfigured = aiEndpointConfigured();
  const isOfflineResult = result?.source === "offline-template";
  const resultRef = useRef<HTMLDivElement>(null);

  // On small screens the result card sits below the form — bring it into view once a run finishes.
  useEffect(() => {
    if (status !== "success") return;
    if (window.innerWidth >= 1024) return;
    const timer = window.setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
    return () => window.clearTimeout(timer);
  }, [status]);

  const update = (key: string, value: string) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const validate = (values: Record<string, string>) => {
    const next: Record<string, string> = {};
    for (const field of tool.fields) {
      if (field.required && !(values[field.key] ?? "").trim()) next[field.key] = `${field.label} is required.`;
    }
    return next;
  };

  const run = async (values: Record<string, string>, options: { forceOffline?: boolean } = {}) => {
    const nextErrors = validate(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setStatus("idle");
      setError(null);
      return;
    }
    if (store.remaining <= 0) {
      setStatus("error");
      setError(
        `You've used all ${store.limit} generations on the ${store.planInfo.name} plan this month. Upgrade to keep going, or wait until your usage resets on ${nextPeriodLabel()}.`,
      );
      return;
    }
    setStatus("loading");
    setError(null);
    setCopied(false);
    setLastInputs(values);
    try {
      const generated = await generate(tool, values, { sessionToken: accessToken, forceOffline: options.forceOffline });
      const record: Generation = {
        id: uid(16),
        toolId: tool.id,
        title: generated.title,
        inputs: values,
        output: generated.output,
        source: generated.source,
        createdAt: new Date().toISOString(),
      };
      store.addGeneration(record);
      setResult(generated);
      setStatus("success");
      toast.push({
        variant: "success",
        title: "Generation complete",
        description: generated.source === "ai" ? "Saved to your history." : "Offline template result saved to your history.",
      });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Generation failed. Please try again.");
      setStatus("error");
    }
  };

  const onSubmit = () => void run(inputs);

  const copy = async () => {
    if (!result) return;
    const ok = await copyToClipboard(result.output);
    setCopied(ok);
    toast.push(ok ? { variant: "success", title: "Copied to clipboard" } : { variant: "error", title: "Couldn't copy", description: "Select the text and copy it manually." });
  };

  const reset = () => {
    setInputs(defaultInputs(tool));
    setErrors({});
    setResult(null);
    setError(null);
    setStatus("idle");
    setLastInputs(null);
    setCopied(false);
  };

  const limitReached = store.remaining <= 0;

  return (
    <DashboardShell title={tool.name} description={tool.short}>
      <Link to="/dashboard/tools" className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-navy-950">
        <ArrowLeft className="h-4 w-4" aria-hidden />
        All tools
      </Link>

      <div className="mt-4 flex items-start gap-4">
        <IconTile icon={tool.icon} size="lg" />
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-navy-950">{tool.name}</h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-slate-600">{tool.description}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-12">
        {/* Form */}
        <Card className="p-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-navy-950">Tell us about the job</h3>
            <button
              type="button"
              onClick={() => {
                const example = tool.examples[0];
                setInputs(example.inputs);
                setErrors({});
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50"
            >
              <Wand2 className="h-3.5 w-3.5 text-brand-600" aria-hidden />
              Try an example
            </button>
          </div>

          <form
            className="mt-5 space-y-5"
            onSubmit={(event) => {
              event.preventDefault();
              onSubmit();
            }}
            noValidate
          >
            {tool.fields.map((field) => {
              const id = `field-${field.key}`;
              const value = inputs[field.key] ?? "";
              const error = errors[field.key];
              const shared = {
                id,
                value,
                "aria-invalid": error ? (true as const) : undefined,
                "aria-describedby": error ? `${id}-error` : undefined,
              };
              return (
                <Field key={field.key} label={field.label} htmlFor={id} required={field.required} hint={field.hint} error={error}>
                  {field.type === "textarea" ? (
                    <Textarea rows={field.rows ?? 3} placeholder={field.placeholder} onChange={(event) => update(field.key, event.target.value)} {...shared} />
                  ) : field.type === "select" ? (
                    <Select onChange={(event) => update(field.key, event.target.value)} {...shared}>
                      {!field.defaultValue && (
                        <option value="" disabled>
                          Select…
                        </option>
                      )}
                      {field.options?.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </Select>
                  ) : (
                    <Input type="text" placeholder={field.placeholder} onChange={(event) => update(field.key, event.target.value)} {...shared} />
                  )}
                </Field>
              );
            })}

            <div className="border-t border-slate-100 pt-5">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <span className={`h-1.5 w-1.5 rounded-full ${endpointConfigured ? "bg-emerald-500" : "bg-amber-500"}`} aria-hidden />
                  {endpointConfigured ? "Server AI endpoint connected" : "Offline templates — no AI endpoint configured"}
                </span>
                <span className="tabular-nums">
                  {store.usageCount} / {store.limit} used
                </span>
              </div>
              <Button
                type="submit"
                full
                size="lg"
                variant="accent"
                className="mt-4"
                loading={status === "loading"}
                disabled={limitReached}
                icon={<Sparkles className="h-4 w-4" aria-hidden />}
              >
                {status === "loading" ? "Generating…" : "Generate"}
              </Button>
              {limitReached && (
                <p className="mt-3 text-center text-xs text-slate-500">
                  Monthly limit reached.{" "}
                  <Link to="/dashboard/billing" className="font-medium text-brand-700 hover:underline">
                    Upgrade your plan
                  </Link>{" "}
                  to continue.
                </p>
              )}
              {store.remaining > 0 && store.remaining <= 5 && (
                <p className="mt-3 text-center text-xs text-amber-700">Only {store.remaining} generation{store.remaining === 1 ? "" : "s"} left this month.</p>
              )}
            </div>
          </form>
        </Card>

        {/* Result */}
        <Card className="flex min-h-[520px] scroll-mt-20 flex-col p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-navy-950">{tool.outputLabel}</h3>
            {result && status === "success" && (
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={isOfflineResult ? "warning" : "success"} dot>
                  {isOfflineResult ? "Offline template" : `AI generated${result.model ? ` · ${result.model}` : ""}`}
                </Badge>
                <span className="text-xs text-slate-500 tabular-nums">{wordCount(result.output)} words</span>
              </div>
            )}
          </div>

          <div className="mt-4 flex-1">
            {status === "idle" && (
              <EmptyState
                icon={tool.icon}
                title="Your result will appear here"
                description="Fill in the form and press Generate. You can copy, download or regenerate the result, and every run is saved to your history."
              />
            )}

            {status === "loading" && (
              <div className="space-y-3" aria-busy="true" aria-live="polite">
                <p className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-600">
                  <RefreshCw className="h-4 w-4 animate-spin text-brand-600" aria-hidden />
                  {endpointConfigured ? "Calling the AI endpoint…" : "Building your result from offline templates…"}
                </p>
                <div className="skeleton h-5 w-1/3" />
                <div className="skeleton h-4 w-full" />
                <div className="skeleton h-4 w-11/12" />
                <div className="skeleton h-4 w-4/5" />
                <div className="skeleton h-5 w-1/4 !mt-6" />
                <div className="skeleton h-4 w-full" />
                <div className="skeleton h-4 w-10/12" />
                <div className="skeleton h-4 w-3/5" />
              </div>
            )}

            {status === "error" && error && (
              <Alert tone="danger" icon={<AlertCircle className="h-4 w-4" aria-hidden />} title="Generation didn't start or failed">
                {error}
              </Alert>
            )}

            {status === "success" && result && (
              <div ref={resultRef} className="animate-fade-in">
                <h4 className="text-lg font-semibold tracking-tight text-navy-950">{result.title}</h4>
                {isOfflineResult && (
                  <p className="mt-2 inline-flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-800 ring-1 ring-amber-100">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden />
                    <span>
                      Produced by a built-in offline template from your inputs — not by an AI model.{" "}
                      <Link to="/dashboard/settings" className="font-semibold underline underline-offset-2">
                        Connect an AI endpoint
                      </Link>{" "}
                      for model-generated results.
                    </span>
                  </p>
                )}
                <RichText content={result.output} className="mt-4" />
              </div>
            )}
          </div>

          {status === "error" && error && (
            <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-5">
              {lastInputs && (
                <Button variant="secondary" size="sm" onClick={() => void run(lastInputs)} icon={<RefreshCw className="h-4 w-4" aria-hidden />}>
                  Try again
                </Button>
              )}
              {endpointConfigured && !limitReached && lastInputs && (
                <Button variant="ghost" size="sm" onClick={() => void run(lastInputs, { forceOffline: true })}>
                  Use offline template instead
                </Button>
              )}
              {limitReached && (
                <Button to="/dashboard/billing" size="sm" variant="accent">
                  Upgrade plan
                </Button>
              )}
            </div>
          )}

          {status === "success" && result && (
            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-5">
              <Button variant="secondary" size="sm" onClick={() => void copy()} icon={copied ? <Info className="h-4 w-4 text-emerald-600" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}>
                {copied ? "Copied" : "Copy"}
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => downloadText(`${slugify(tool.id)}-${result.title.slice(0, 32).replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.txt`, `${result.title}\n\n${result.output}\n`)}
                icon={<Download className="h-4 w-4" aria-hidden />}
              >
                Download
              </Button>
              <Button variant="secondary" size="sm" onClick={() => lastInputs && void run(lastInputs)} icon={<RefreshCw className="h-4 w-4" aria-hidden />}>
                Regenerate
              </Button>
              <Button variant="ghost" size="sm" onClick={reset} className="ml-auto" icon={<RotateCcw className="h-4 w-4" aria-hidden />}>
                Start over
              </Button>
            </div>
          )}
        </Card>
      </div>
    </DashboardShell>
  );
}
