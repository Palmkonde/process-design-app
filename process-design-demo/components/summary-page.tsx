"use client";

import { useState, type ReactNode } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NewWorkshopButton } from "@/components/new-workshop";
import { downloadSummaryFile, useSummaryData } from "@/components/summary-data";
import { buildSummaryMarkdown } from "@/lib/summary-markdown";

type Block = { type: "h2" | "h3" | "p"; text: string } | { type: "ul"; items: string[] };

// Splits the Summary File's Markdown into blocks, so the page shows exactly what
// the file holds. Only the forms buildSummaryMarkdown writes: "## " and "### "
// headings, "- " items (a multi-line item goes on in indented lines), paragraphs.
function summaryBlocks(markdown: string): Block[] {
  const blocks: Block[] = [];
  for (const line of markdown.split("\n")) {
    const last = blocks.at(-1);
    if (line.startsWith("# ") || line === "") continue;
    if (line.startsWith("### ")) blocks.push({ type: "h3", text: line.slice(4) });
    else if (line.startsWith("## ")) blocks.push({ type: "h2", text: line.slice(3) });
    else if (line.startsWith("- ")) {
      if (last?.type === "ul") last.items.push(line.slice(2).trimEnd());
      else blocks.push({ type: "ul", items: [line.slice(2).trimEnd()] });
    } else if (line.startsWith("  ") && last?.type === "ul") {
      last.items[last.items.length - 1] += `\n${line.trim()}`;
    } else blocks.push({ type: "p", text: line });
  }
  return blocks;
}

// **bold** and _italic_; an underscore inside a word (snake_case) stays as it is.
function Inline({ text }: { text: string }): ReactNode {
  return text
    .split(/(\*\*[^*]+\*\*|(?<!\w)_[^_]+_(?!\w))/)
    .map((part, i) =>
      i % 2 === 0 ? part : part.startsWith("**") ? <b key={i}>{part.slice(2, -2)}</b> : <i key={i}>{part.slice(1, -1)}</i>,
    );
}

// The Summary: shown after step 6's Done, not a step on the Process Step Bar.
export function SummaryPage() {
  const data = useSummaryData();
  const [date] = useState(() => new Date());
  const blocks = summaryBlocks(buildSummaryMarkdown({ ...data, date }));

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col items-start gap-3 rounded-2xl border-2 border-outline bg-note-1 p-6 shadow-hard">
        <h2 className="font-heading text-4xl font-bold tracking-tight">You're done! 🎉</h2>
        <p className="font-medium">
          Nice work, team. Here is everything you decided, step by step. Use the bar above to go
          back to any step.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            onClick={() => downloadSummaryFile(data)}
            className="h-10 rounded-xl border-2 border-outline px-5 font-bold shadow-hard-sm"
          >
            <Download /> Download Summary File
          </Button>
          <NewWorkshopButton className="h-10 rounded-xl border-2 border-outline px-5 font-bold" />
        </div>
      </header>

      <article data-testid="summary" className="flex flex-col gap-3 rounded-2xl border-2 border-outline bg-card p-6">
        {blocks.map((block, i) =>
          block.type === "h2" ? (
            <h3 key={i} className="mt-4 font-heading text-2xl font-bold first:mt-0">
              <Inline text={block.text} />
            </h3>
          ) : block.type === "h3" ? (
            <h4 key={i} className="font-heading text-lg font-bold">
              <Inline text={block.text} />
            </h4>
          ) : block.type === "ul" ? (
            <ul key={i} className="flex list-disc flex-col gap-1 pl-6">
              {block.items.map((item, j) => (
                <li key={j} className="whitespace-pre-line">
                  <Inline text={item} />
                </li>
              ))}
            </ul>
          ) : (
            <p key={i} className="whitespace-pre-line">
              <Inline text={block.text} />
            </p>
          ),
        )}
      </article>
    </div>
  );
}
