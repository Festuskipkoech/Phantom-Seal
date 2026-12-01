import type { ComponentType } from "react"
import { CheckIcon, MinusIcon } from "@phosphor-icons/react/dist/ssr"

import { cn } from "@/lib/utils"
import { SectionHeading } from "@/components/home/section-heading"

// Wording for this section. Edit it here.
const LIMITS = {
  eyebrow: "Honest limits",
  title: "What it can do, and what it can’t.",
  intro: "We’d rather you hear the limits from us now than find out later.",
  can: {
    title: "It can",
    items: [
      "Show which company a leaked copy was sealed for.",
      "Keep working when text is copied and pasted, in most cases.",
      "Seal Word documents, PDFs and plain text files.",
    ],
  },
  cant: {
    title: "It can’t",
    items: [
      "Stop anyone from sharing your document. It helps you prove where a leak came from, after the fact.",
      "Survive a document being retyped by hand, photographed or screenshotted.",
      "Replace legal advice. It is technical evidence, and how far it counts depends on where you live.",
    ],
  },
}

type IconType = ComponentType<{ size?: number; weight?: "bold"; className?: string }>

function LimitsCard({
  title,
  items,
  icon: Icon,
  positive,
}: {
  title: string
  items: string[]
  icon: IconType
  positive: boolean
}) {
  return (
    <div
      className={cn(
        "min-w-0 rounded-[16px] border p-6 sm:p-8 lg:p-[34px]",
        positive ? "border-white bg-tint" : "border-white bg-surface shadow-md"
      )}
    >
      <h3 className="mb-[22px] text-2xl tracking-[-0.01em]">{title}</h3>
      <ul className="flex flex-col gap-[18px]">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <Icon
              size={22}
              weight="bold"
              className={cn(
                "mt-0.5 flex-none",
                positive ? "text-primary" : "text-ink-soft"
              )}
            />
            <p className="text-base leading-[1.55]">{item}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function HonestLimits() {
  return (
    // Starts white (joining the privacy section's white bottom), ends grey.
    <section
      aria-labelledby="limits-title"
      className="section-split-surface [--split:64%]"
    >
      <div className="page py-[clamp(56px,8vw,104px)]">
        <SectionHeading
          eyebrow={LIMITS.eyebrow}
          title={LIMITS.title}
          titleId="limits-title"
        />
        <p className="mt-4 max-w-[34em] text-[17px] leading-relaxed text-ink-soft sm:text-lg">
          {LIMITS.intro}
        </p>

        <div className="mt-8 grid gap-5 sm:mt-10 min-[820px]:grid-cols-2">
          <LimitsCard
            title={LIMITS.can.title}
            items={LIMITS.can.items}
            icon={CheckIcon}
            positive
          />
          <LimitsCard
            title={LIMITS.cant.title}
            items={LIMITS.cant.items}
            icon={MinusIcon}
            positive={false}
          />
        </div>
      </div>
    </section>
  )
}