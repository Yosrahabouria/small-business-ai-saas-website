import { Fragment } from "react";
import { cn } from "@/utils/cn";

/**
 * Minimal, safe renderer for generated content: supports "### " / "## "
 * headings, dash and numbered lists, paragraphs, **bold** and `code`.
 * Everything is rendered as text — no HTML is ever injected.
 */
type Block =
  | { type: "h3"; text: string }
  | { type: "h4"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] };

function parse(content: string): Block[] {
  const lines = content.replace(/\r/g, "").split("\n");
  const blocks: Block[] = [];
  let list: { kind: "ul" | "ol"; items: string[] } | null = null;
  const flush = () => {
    if (list) blocks.push({ type: list.kind, items: list.items });
    list = null;
  };
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      flush();
      continue;
    }
    if (line.startsWith("### ")) {
      flush();
      blocks.push({ type: "h4", text: line.slice(4) });
      continue;
    }
    if (line.startsWith("## ")) {
      flush();
      blocks.push({ type: "h3", text: line.slice(3) });
      continue;
    }
    const ul = /^[-•*]\s+(.*)$/.exec(line);
    const ol = /^\d+[.)]\s+(.*)$/.exec(line);
    if (ul) {
      if (!list || list.kind !== "ul") {
        flush();
        list = { kind: "ul", items: [] };
      }
      list.items.push(ul[1]);
      continue;
    }
    if (ol) {
      if (!list || list.kind !== "ol") {
        flush();
        list = { kind: "ol", items: [] };
      }
      list.items.push(ol[1]);
      continue;
    }
    flush();
    blocks.push({ type: "p", text: line });
  }
  flush();
  return blocks;
}

function Inline({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong key={index} className="font-semibold text-navy-950">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith("`") && part.endsWith("`")) {
          return (
            <code key={index} className="rounded bg-slate-100 px-1 py-0.5 text-[13px] text-navy-900">
              {part.slice(1, -1)}
            </code>
          );
        }
        return <Fragment key={index}>{part}</Fragment>;
      })}
    </>
  );
}

export function RichText({ content, className }: { content: string; className?: string }) {
  const blocks = parse(content);
  return (
    <div className={cn("space-y-3 text-[15px] leading-relaxed text-slate-700", className)}>
      {blocks.map((block, index) => {
        if (block.type === "h3") {
          return (
            <h3 key={index} className="pt-1 text-base font-semibold text-navy-950">
              <Inline text={block.text} />
            </h3>
          );
        }
        if (block.type === "h4") {
          return (
            <h4 key={index} className="pt-2 text-sm font-semibold uppercase tracking-wide text-navy-800">
              <Inline text={block.text} />
            </h4>
          );
        }
        if (block.type === "ul") {
          return (
            <ul key={index} className="space-y-1.5 pl-1">
              {block.items.map((item, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <Inline text={item} />
                  </span>
                </li>
              ))}
            </ul>
          );
        }
        if (block.type === "ol") {
          return (
            <ol key={index} className="space-y-1.5 pl-1">
              {block.items.map((item, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-navy-50 text-[11px] font-semibold text-navy-800">
                    {i + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <Inline text={item} />
                  </span>
                </li>
              ))}
            </ol>
          );
        }
        return (
          <p key={index}>
            <Inline text={block.text} />
          </p>
        );
      })}
    </div>
  );
}
