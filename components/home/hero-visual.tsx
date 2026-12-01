import {
  CheckIcon,
  FileIcon,
  MagnifyingGlassIcon,
} from "@phosphor-icons/react/dist/ssr";

import { cn } from "@/lib/utils";

// Copy shown inside the illustration.
const VISUAL = {
  fileName: "Your CV.docx",
  badge: "Sealed",
  hiddenLabel: "Example of what is hidden inside",
  hiddenTitle: "Sealed for Acme Corp",
  hiddenNote: "Matches the proof file you kept.",
};

/** A grey placeholder line standing in for text in the sample document. */
function Line({ className }: { className: string }) {
  return <div className={cn("h-[9px] rounded-[5px] bg-line", className)} />;
}

/** Tiny dot that stands in for a hidden mark between words. */
function Mark() {
  return <div className="size-[5px] flex-none rounded-full bg-primary" />;
}

/**
 * Decorative picture of a sealed document and what is hidden in it.
 * Purely visual, so it is hidden from screen readers.
 */
export function HeroVisual() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto h-[420px] w-full max-w-[520px] animate-in fade-in slide-in-from-bottom-3 duration-700 motion-reduce:animate-none sm:h-[440px]"
    >
      {/* The sample document */}
      <div className="absolute top-0 right-10 left-0 h-[340px] rounded-[22px] border border-background bg-surface p-5 shadow-xl sm:right-12 sm:p-[22px]">
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2 text-sm font-semibold text-ink">
            <FileIcon size={20} className="flex-none text-ink-soft" />
            <span className="truncate">{VISUAL.fileName}</span>
          </div>
          <div className="inline-flex flex-none items-center gap-1.5 rounded-full bg-primary py-1 pr-3 pl-2 text-xs font-bold text-canvas">
            <CheckIcon size={14} weight="bold" />
            {VISUAL.badge}
          </div>
        </div>

        <div className="my-[18px] h-px bg-line" />

        <div className="h-3.5 w-[46%] rounded-[7px] bg-tint-line" />
        <Line className="mt-3 w-[30%]" />
        <Line className="mt-[22px] w-[94%]" />
        <Line className="mt-[11px] w-full" />
        <div className="mt-[11px] flex items-center gap-[9px]">
          <Line className="w-[20%]" />
          <Mark />
          <Line className="w-[24%]" />
          <Mark />
          <Line className="w-[15%]" />
          <Mark />
          <Line className="w-[22%]" />
        </div>
        <Line className="mt-[11px] w-[86%]" />
        <Line className="mt-[11px] w-[58%]" />
        <Line className="mt-[22px] w-[96%]" />
        <Line className="mt-[11px] w-[72%]" />
      </div>

      {/* What the seal reveals */}
      <div className="absolute right-0 bottom-0 left-10 rounded-[20px] bg-night px-5 py-5 text-canvas shadow-[0_22px_44px_-18px_rgb(13_27_26/0.5)] sm:left-12 sm:px-6 sm:py-[22px]">
        <p className="flex items-center gap-2 text-xs font-bold tracking-[0.08em] text-mint uppercase">
          <MagnifyingGlassIcon size={16} weight="bold" className="flex-none" />
          {VISUAL.hiddenLabel}
        </p>
        <p className="mt-2.5 font-heading text-[clamp(1.35rem,3.2vw,1.65rem)] leading-tight font-bold tracking-tight">
          {VISUAL.hiddenTitle}
        </p>
        <p className="mt-1.5 text-sm text-mist">{VISUAL.hiddenNote}</p>
      </div>
    </div>
  );
}
