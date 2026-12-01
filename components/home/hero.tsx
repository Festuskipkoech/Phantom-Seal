import Link from "next/link";
import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr";

import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { HeroVisual } from "@/components/home/hero-visual";

// All the wording and links for this section live here.
// Switch the hrefs to "/protect" and "/protect?mode=check" once that page exists.
const HERO = {
  pill: "Free and private. Nothing is uploaded.",
  titleStart: "If your document leaks, ",
  titleHighlight: "you’ll know who it came from.",
  intro:
    "Seal your CV, contract or letter with a mark nobody can see before you send it. If a copy ever turns up where it shouldn’t, the mark shows who it was sent to.",
  seal: { label: "Protect a document", href: "/#choose" },
  check: { label: "I found a document to check", href: "/#choose" },
  reassurance: "No account, no sign-up. Works on your phone or laptop.",
};

export function Hero() {
  return (
    // Grey on top, white at the bottom. The white part continues into the
    // trust strip, so the two sections read as one. Move the stop with --split.
    <section
      aria-labelledby="hero-title"
      className="section-split-canvas [--split:72%]"
    >
      <div className="page grid items-center gap-12 pt-5 pb-12 sm:pt-12 sm:pb-20 min-[900px]:grid-cols-2 min-[900px]:gap-16 lg:pt-7 lg:pb-10">
        <div className="min-w-0">
          <p className="inline-flex items-center gap-2 rounded-full border border-canvas bg-tint px-3.5 py-1.5 text-[13px] font-semibold text-primary">
            <span
              className="size-2 rounded-medium bg-primary"
              aria-hidden="true"
            />
            {HERO.pill}
          </p>

          <h1
            id="hero-title"
            className="mt-5 text-[clamp(2.4rem,5.6vw,4.25rem)] leading-[1.04] tracking-[-0.025em]"
          >
            {HERO.titleStart}
            <span className="text-primary">{HERO.titleHighlight}</span>
          </h1>

          <p className="mt-5 max-w-[34em] text-[clamp(1.05rem,1.6vw,1.25rem)] leading-relaxed text-ink-soft">
            {HERO.intro}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              href={HERO.seal.href}
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-[52px] w-full gap-2.5 rounded-[14px] px-[26px] font-bold sm:w-auto",
              )}
            >
              {HERO.seal.label}
              <ArrowRightIcon size={20} weight="bold" />
            </Link>
            <Link
              href={HERO.check.href}
              className={cn(
                buttonVariants({ variant: "outline" }),
                "h-[52px] w-full rounded-[14px] border-[1.5px] px-6 font-bold text-ink sm:w-auto",
              )}
            >
              {HERO.check.label}
            </Link>
          </div>

          <p className="mt-[18px] text-sm text-ink-soft">{HERO.reassurance}</p>
        </div>

        <div className="min-w-0">
          <HeroVisual />
        </div>
      </div>
    </section>
  );
}
