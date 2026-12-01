import {
  ChatCircleTextIcon,
  DevicesIcon,
  FileTextIcon,
} from "@phosphor-icons/react/dist/ssr"
import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { CopyEmailButton } from "@/components/home/copy-email-button"
import { SITE, mailtoHref } from "@/lib/site"

// Wording for this section. Edit it here.
const CONTACT = {
  eyebrow: "Get in touch",
  title: "Questions, feedback, or something not working?",
  intro:
    "Send us a note. If a document wouldn’t seal or check properly, tell us what kind of file it was and what you saw.",
  send: "Send an email",
  note: "Please don’t attach your documents or proof files. We never need them.",
}
// What a helpful message contains. Edit the wording here.
const TELL_US = {
  title: "It helps if you tell us",
  items: [
    { icon: FileTextIcon, text: "What kind of file it was?" },
    { icon: ChatCircleTextIcon, text: "What you did, and what you saw" },
    { icon: DevicesIcon, text: "Your device and browser" },
  ],
}
export function Contact() {
  return (
    // Starts white (joining the FAQ's white bottom), ends grey, and the panel
    // straddles the colour change. The dark footer follows.
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="section-split-surface scroll-mt-4 [--split:62%]"
    >
      <div className="page py-[clamp(56px,8vw,104px)]">
        <div className="grid items-center gap-8 rounded-[16px] border border-surface shadow-md bg-tint p-6 sm:p-10 min-[860px]:grid-cols-[1.15fr_1fr] min-[860px]:gap-14 lg:p-14">
          <div className="min-w-0">
            <p className="mb-3 text-[13px] font-bold tracking-widest text-primary uppercase">
              {CONTACT.eyebrow}
            </p>
            <h2
              id="contact-title"
              className="text-[clamp(1.9rem,3.8vw,2.6rem)] leading-[1.1]"
            >
              {CONTACT.title}
            </h2>
            <p className="mt-4 max-w-[32em] text-[17px] leading-relaxed text-ink-soft">
              {CONTACT.intro}
            </p>
          </div>

          <div className="min-w-0">
            <div className="rounded-control border border-surface-line bg-surface px-4 py-4">
            <p className="text-[15px] font-bold text-ink">{TELL_US.title}</p>
            <ul className="mt-3 grid gap-3">
                {TELL_US.items.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-3">
                    <Icon
                    size={22}
                    aria-hidden="true"
                    className="mt-px flex-none text-primary"
                    />
                    <span className="text-[12px] leading-snug text-ink-soft">{text}</span>
                </li>
                ))}
            </ul>
            </div>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <a
                href={mailtoHref()}
                className={cn(
                  buttonVariants({ variant: "default" }),
                  "h-[52px] w-full gap-2.5 rounded-[14px] px-6 font-bold sm:w-auto"
                )}
              >
                {CONTACT.send}
              </a>
              <CopyEmailButton address={SITE.email} className="w-full sm:w-auto" />
            </div>

            <p className="mt-4 text-sm leading-normal text-ink-soft">
              {CONTACT.note}
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}