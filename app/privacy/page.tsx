import type { Metadata } from "next"
import type { ComponentType } from "react"
import Link from "next/link"
import {
  ArrowRightIcon,
  ChartLineUpIcon,
  CheckIcon,
  CookieIcon,
  HardDrivesIcon,
  LockSimpleIcon,
  MinusIcon,
  ShieldCheckIcon,
} from "@phosphor-icons/react/dist/ssr"

import { cn } from "@/lib/utils"
import { SITE } from "@/lib/site"

export const metadata: Metadata = {
  title: "Privacy and terms",
  description:
    "How PhantomSeal handles your information, and the plain-words rules for using it. Your documents never leave your device.",
}

// Wording for this page. Edit it here. Change LAST_UPDATED whenever the text changes.
const LAST_UPDATED = "1 December 2026"
const VERCEL_PRIVACY_URL = "https://vercel.com/legal/privacy-notice"

const HEADER = {
  eyebrow: "Privacy and terms",
  title: "Your documents stay yours.",
  intro:
    "PhantomSeal is built so we never see your documents, your proof files or the names you seal them for. Here is what that means in plain words.",
}

type IconType = ComponentType<{ size?: number; weight?: "bold"; className?: string }>

const IN_SHORT: { icon: IconType; title: string; text: string }[] = [
  {
    icon: LockSimpleIcon,
    title: "Nothing is uploaded",
    text: "Sealing and checking happen on your device. Your files never reach us.",
  },
  {
    icon: ChartLineUpIcon,
    title: "We count visits, nothing more",
    text: "A simple visit counter with no cookies. It never involves your documents.",
  },
  {
    icon: ShieldCheckIcon,
    title: "No accounts, no tracking",
    text: "You don’t sign up, and we don’t follow you around the internet.",
  },
]

const STAYS = {
  title: "Stays on your device",
  items: [
    "Your documents, before and after sealing.",
    "Your proof files.",
    "The company or person you seal a document for.",
    "Everything you choose or type on the Seal and Check pages.",
  ],
}

const HOST = {
  title: "What our host can see",
  items: [
    "Standard technical details when you open the site, such as your IP address, browser and the page you asked for.",
    "That is handled by Vercel, who host PhantomSeal. It happens for every website, and it never includes your documents.",
  ],
}

const PRIVACY_BLOCKS: { id?: string; icon: IconType; title: string; text: string }[] = [
  {
    id: "visits",
    icon: ChartLineUpIcon,
    title: "Counting visits",
    text: "We use Vercel Web Analytics to count how many people visit and which pages they open. It doesn’t use cookies and it keeps anonymised data. We can see which pages were visited, where visitors came from, and a rough location, device type and browser. It never involves your documents, proof files or company names. Some browsers and ad blockers block it, and that’s fine.",
  },
  {
    icon: CookieIcon,
    title: "Cookies and fonts",
    text: "PhantomSeal doesn’t use cookies. The fonts are served from this site, not from Google or any other outside service.",
  },
  {
    id: "emails",
    icon: HardDrivesIcon,
    title: "If you email us",
    text: "We use your email address and your message only to reply. We don’t share them and we won’t add you to any list. Please don’t attach your documents or proof files, because we never need them. You can ask us to delete your messages at any time.",
  },
]

const TERMS: { title: string; text: string }[] = [
  {
    title: "It’s free and provided as is",
    text: `PhantomSeal is free and open source under the ${SITE.licenseName}. It comes without a promise that it will always work or suit what you need.`,
  },
  {
    title: "A seal can be lost",
    text: "Retyping a document, photographing it or taking a screenshot removes the seal. PhantomSeal can’t stop anyone sharing your document. It helps you show where a leak came from, afterwards.",
  },
  {
    title: "It’s evidence, not legal advice",
    text: "A match is technical evidence. How far it counts depends on where you live, so speak to a lawyer before you act on it.",
  },
  {
    title: "Keep your proof file safe",
    text: "Only your proof file can reveal who a document was sealed for. We never see it, so we can’t recover it if you lose it.",
  },
  {
    title: "Use it responsibly",
    text: "Only seal documents you have the right to share, and use PhantomSeal lawfully. Don’t use it to harass or mislead anyone.",
  },
  {
    title: "Our responsibility is limited",
    text: "As far as the law allows, we aren’t responsible for losses that come from using PhantomSeal, or from being unable to use it, including a lost proof file or a seal that didn’t hold.",
  },
]

const SECTIONS = [
  { id: "privacy", label: "Privacy" },
  { id: "visits", label: "Counting visits" },
  { id: "emails", label: "If you email us" },
  { id: "terms", label: "Terms" },
]

function ListCard({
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
        "min-w-0 rounded-[22px] border p-6 sm:p-7",
        positive ? "border-tint-line bg-tint" : "border-line bg-surface shadow-card"
      )}
    >
      <h3 className="mb-5 text-xl tracking-[-0.01em]">{title}</h3>
      <ul className="flex flex-col gap-4">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <span aria-hidden="true" className="mt-0.5 flex-none">
              <Icon
                size={22}
                weight="bold"
                className={positive ? "text-primary" : "text-ink-soft"}
              />
            </span>
            <p className="text-[15px] leading-[1.55]">{item}</p>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function PrivacyPage() {
  return (
    <main id="main">
      {/* Header: grey on top, white at the bottom, with the three cards across the join. */}
      <section aria-labelledby="legal-title" className="section-split-canvas [--split:68%]">
        <div className="page pt-[clamp(28px,5vw,64px)] pb-[clamp(40px,6vw,80px)]">
          <p className="mb-3 text-[13px] font-bold tracking-widest text-primary uppercase">
            {HEADER.eyebrow}
          </p>
          <h1
            id="legal-title"
            className="max-w-[14em] text-[clamp(2.1rem,5vw,3.5rem)] leading-[1.05] tracking-[-0.025em]"
          >
            {HEADER.title}
          </h1>
          <p className="mt-4 max-w-[38em] text-[clamp(1rem,1.5vw,1.15rem)] leading-relaxed text-ink-soft">
            {HEADER.intro}
          </p>
          <p className="mt-3 text-sm font-semibold text-ink-soft">Last updated {LAST_UPDATED}</p>

          <ul className="mt-9 grid gap-4 md:grid-cols-3">
            {IN_SHORT.map(({ icon: Icon, title, text }) => (
              <li key={title} className="card min-w-0 p-5 sm:p-6">
                <span
                  aria-hidden="true"
                  className="flex size-11 items-center justify-center rounded-xl border border-tint-line bg-tint text-primary"
                >
                  <Icon size={22} />
                </span>
                <h2 className="mt-4 text-lg leading-tight tracking-[-0.01em]">{title}</h2>
                <p className="mt-1.5 text-[15px] leading-normal text-ink-soft">{text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-surface">
        <div className="page grid gap-10 py-[clamp(40px,6vw,88px)] lg:grid-cols-[210px_minmax(0,1fr)] lg:gap-16">
          <nav aria-label="On this page" className="lg:sticky lg:top-6 lg:self-start">
            <p className="mb-3 text-[13px] font-bold tracking-widest text-ink-soft uppercase">
              On this page
            </p>
            <ul className="flex flex-wrap gap-2 lg:flex-col lg:items-start">
              {SECTIONS.map((section) => (
                <li key={section.id}>
                  <a
                    href={`#${section.id}`}
                    className="inline-flex min-h-11 items-center rounded-full border border-tint-line px-4 text-[15px] font-semibold text-primary transition-colors hover:bg-tint"
                  >
                    {section.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0 max-w-[760px]">
            <section id="privacy" aria-labelledby="privacy-title" className="scroll-mt-6">
              <h2
                id="privacy-title"
                className="text-[clamp(1.7rem,3.2vw,2.3rem)] leading-[1.1] tracking-[-0.02em]"
              >
                Privacy
              </h2>
              <p className="mt-3 text-[17px] leading-relaxed text-ink-soft">
                PhantomSeal does its work in your browser. We built it that way on purpose, so
                there is very little for us to know about you.
              </p>

              <div className="mt-7 grid gap-4 md:grid-cols-2">
                <ListCard title={STAYS.title} items={STAYS.items} icon={CheckIcon} positive />
                <ListCard title={HOST.title} items={HOST.items} icon={MinusIcon} positive={false} />
              </div>
              <p className="mt-4 text-sm leading-normal text-ink-soft">
                Read how Vercel handles this on their{" "}
                <a
                  href={VERCEL_PRIVACY_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-primary underline underline-offset-2"
                >
                  privacy notice
                </a>
                .
              </p>

              <div className="mt-10 grid gap-8">
                {PRIVACY_BLOCKS.map(({ id, icon: Icon, title, text }) => (
                  <div key={title} id={id} className="scroll-mt-6 flex items-start gap-4">
                    <span
                      aria-hidden="true"
                      className="flex size-11 flex-none items-center justify-center rounded-xl border border-tint-line bg-tint text-primary"
                    >
                      <Icon size={22} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-xl leading-tight tracking-[-0.01em]">{title}</h3>
                      <p className="mt-2 text-base leading-relaxed text-ink-soft">{text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section
              id="terms"
              aria-labelledby="terms-title"
              className="mt-[clamp(48px,7vw,88px)] scroll-mt-6"
            >
              <h2
                id="terms-title"
                className="text-[clamp(1.7rem,3.2vw,2.3rem)] leading-[1.1] tracking-[-0.02em]"
              >
                Terms
              </h2>
              <p className="mt-3 text-[17px] leading-relaxed text-ink-soft">
                The rules for using PhantomSeal, in plain words. By using the site you agree to
                them.
              </p>

              <ol className="mt-7 grid gap-3.5">
                {TERMS.map((term, index) => (
                  <li
                    key={term.title}
                    className="flex items-start gap-4 rounded-2xl border border-line bg-canvas p-5"
                  >
                    <span
                      aria-hidden="true"
                      className="flex size-9 flex-none items-center justify-center rounded-full bg-primary text-[15px] font-bold text-canvas"
                    >
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-lg leading-tight tracking-[-0.01em]">{term.title}</h3>
                      <p className="mt-1.5 text-[15px] leading-relaxed text-ink-soft">
                        {term.text}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>

              <p className="mt-6 text-sm leading-normal text-ink-soft">
                We may update these terms. The date at the top of the page shows when they last
                changed.
              </p>
            </section>
          </div>
        </div>
      </section>

      {/* Closing panel: white on top, grey at the bottom, joining the footer area. */}
      <section aria-labelledby="legal-contact-title" className="section-split-surface [--split:55%]">
        <div className="page pb-[clamp(48px,7vw,96px)]">
          <div className="grid items-center gap-6 rounded-[16px] border border-white bg-tint p-6 shadow-md sm:p-10 md:grid-cols-[1fr_auto] md:gap-12">
            <div className="min-w-0">
              <h2
                id="legal-contact-title"
                className="text-[clamp(1.5rem,3vw,2rem)] leading-[1.1] tracking-[-0.02em]"
              >
                Questions about this page?
              </h2>
              <p className="mt-2.5 max-w-[32em] text-base leading-relaxed text-ink-soft">
                If something here isn’t clear, ask us and we will explain it in plain words.
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/#contact" className="btn btn-primary">
                Contact us
                <ArrowRightIcon size={18} weight="bold" aria-hidden="true" />
              </Link>
              <Link href="/protect" className="btn btn-secondary">
                Seal or check a document
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  )
}