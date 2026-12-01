import Link from "next/link"
import type { ComponentType } from "react"
import {
  ArrowRightIcon,
  FileLockIcon,
  FileMagnifyingGlassIcon,
} from "@phosphor-icons/react/dist/ssr"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { SectionHeading } from "@/components/home/section-heading"

// Wording and links. These point at the Protect page, which is built later,
// so they will not work until /protect exists.
const HEADING = "What would you like to do?"

type Choice = {
  tone: "light" | "dark"
  icon: ComponentType<{ size?: number; weight?: "regular"; className?: string }>
  eyebrow: string
  title: string
  text: string
  needLabel: string
  need: string
  cta: string
  href: string
}

const CHOICES: Choice[] = [
  {
    tone: "light",
    icon: FileLockIcon,
    eyebrow: "Before you send",
    title: "Protect a document",
    text: "Seal your CV, contract or letter before you hand it to a company, school or agency.",
    needLabel: "You’ll need:",
    need: "your document and the name of who you’re sending it to.",
    cta: "Seal a document",
    href: "/protect",
  },
  {
    tone: "dark",
    icon: FileMagnifyingGlassIcon,
    eyebrow: "After a leak",
    title: "Trace a leaked document",
    text: "Found a copy of your document somewhere it shouldn’t be? Find out who it was sealed for.",
    needLabel: "You’ll need:",
    need: "the copy you found and your proof file.",
    cta: "Check a document",
    href: "/protect?mode=check",
  },
]

function ChoiceCard({ choice }: { choice: Choice }) {
  const dark = choice.tone === "dark"

  return (
    <article
      className={cn(
        "flex min-w-0 flex-col rounded-[16px] p-6 sm:p-8 lg:p-[38px]",
        dark
          ? "bg-night text-canvas"
          : "border border-canvas bg-surface shadow-card"
      )}
    >

      <p
        className={cn(
          "mt-6 text-[13px] font-bold tracking-widest uppercase",
          dark ? "text-mint" : "text-primary"
        )}
      >
        {choice.eyebrow}
      </p>
      <h3 className="mt-2 mb-3 text-[clamp(1.6rem,2.8vw,2rem)] leading-[1.1] tracking-[-0.015em]">
        {choice.title}
      </h3>
      <p
        className={cn(
          "text-[17px] leading-relaxed",
          dark ? "text-canvas/80" : "text-ink-soft"
        )}
      >
        {choice.text}
      </p>
      <p
        className={cn(
          "mt-5 text-sm leading-normal",
          dark ? "text-mist" : "text-ink-soft"
        )}
      >
        <strong className={dark ? "text-canvas" : "text-ink"}>
          {choice.needLabel}
        </strong>{" "}
        {choice.need}
      </p>

      <div className="mt-auto pt-7">
        <Link
          href={choice.href}
          className={cn(
            buttonVariants({ variant: dark ? "secondary" : "default" }),
            "h-[52px] w-full gap-2.5 rounded-[14px] px-[26px] font-bold sm:w-auto",
            dark && "bg-canvas text-ink hover:bg-white"
          )}
        >
          {choice.cta}
          <ArrowRightIcon size={20} weight="bold" />
        </Link>
      </div>
    </article>
  )
}

export function ChoiceCards() {
  return (
    // Starts white (joining How it works' white bottom) and ends grey.
    // The cards straddle the colour change.
    <section
      id="choose"
      aria-labelledby="choose-title"
      className="section-split-surface scroll-mt-4 [--split:66%]"
    >
      <div className="page py-[clamp(56px,8vw,104px)]">
        <SectionHeading title={HEADING} titleId="choose-title" />

        <div className="mt-8 grid gap-5 sm:mt-10 min-[820px]:grid-cols-2">
          {CHOICES.map((choice) => (
            <ChoiceCard key={choice.title} choice={choice} />
          ))}
        </div>
      </div>
    </section>
  )
}