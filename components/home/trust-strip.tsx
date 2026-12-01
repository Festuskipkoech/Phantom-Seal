import type { ComponentType } from "react"
import {
  CodeIcon,
  ShieldCheckIcon,
  UserMinusIcon,
} from "@phosphor-icons/react/dist/ssr"

// The three promises. Edit the wording here.
const POINTS: {
  icon: ComponentType<{ size?: number; weight?: "regular" | "bold"; className?: string }>
  title: string
  text: string
}[] = [
  {
    icon: ShieldCheckIcon,
    title: "Stays on your device",
    text: "Your document is never uploaded anywhere.",
  },
  {
    icon: UserMinusIcon,
    title: "No account needed",
    text: "No sign-up, no email address, no tracking.",
  },
  {
    icon: CodeIcon,
    title: "Open for anyone to inspect",
    text: "The code is public, so experts can check every claim.",
  },
]

export function TrustStrip() {
  return (
    // White on top (continuing the hero's white), grey at the bottom.
    // The cards straddle the colour change, which gives the depth.
    <section
      aria-label="What you can count on"
      className="section-split-surface [--split:60%]"
    >
      <div className="page py-8 sm:py-9">
        <ul className="grid gap-4 min-[880px]:grid-cols-3">
          {POINTS.map(({ icon: Icon, title, text }) => (
            <li
              key={title}
              className="flex items-start gap-3.5 rounded-[14px] border border-white shadow-md bg-canvas p-5 shadow-card"
            >
              <span
                aria-hidden="true"
                className="flex size-[46px] flex-none items-center justify-center rounded-[13px] bg-primary text-white"
              >
                <Icon size={22} weight="regular" />
              </span>
              <div className="min-w-0">
                <p className="text-base font-bold text-ink">{title}</p>
                <p className="mt-1 text-[15px] leading-normal text-ink-soft">
                  {text}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}