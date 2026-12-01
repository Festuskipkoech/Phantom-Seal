import { CheckIcon } from "@phosphor-icons/react/dist/ssr"

// Wording for this section. Edit it here.
const PRIVACY = {
  eyebrow: "Your privacy",
  title: "You shouldn’t have to trust anyone with your documents.",
  intro:
    "So PhantomSeal is built so there is nobody to trust. Your document never leaves your device, and we couldn’t see it even if we wanted to.",
  points: [
    "Sealing happens inside your own browser. The document is never sent to us or to anyone else.",
    "There is no account, no database and no stored copy, so there is nothing to hack and nothing to hand over.",
    "The code is open source. Anyone can read it and confirm all of this for themselves.",
  ],
}

export function Privacy() {
  return (
    // Starts grey (joining the choice cards' grey bottom) and ends white.
    // The teal panel is the one big dark surface on the page and straddles
    // the colour change like the cards do.
    <section
      aria-labelledby="privacy-title"
      className="section-split-canvas [--split:60%]"
    >
      <div className="page py-[clamp(56px,8vw,104px)]">
        <div className="grid items-start gap-9 rounded-[16px] bg-primary px-6 py-9 text-canvas shadow-pop sm:rounded-[32px] sm:px-10 sm:py-12 min-[900px]:grid-cols-2 min-[900px]:gap-x-16 lg:px-14 lg:py-14">
          <div className="min-w-0">
            <p className="mb-3 text-[13px] font-bold tracking-widest text-mint uppercase">
              {PRIVACY.eyebrow}
            </p>
            <h2
              id="privacy-title"
              className="text-[clamp(1.9rem,3.8vw,2.85rem)] leading-[1.08]"
            >
              {PRIVACY.title}
            </h2>
            <p className="mt-5 max-w-[30em] text-[17px] leading-relaxed text-canvas/85 sm:text-lg">
              {PRIVACY.intro}
            </p>
          </div>

          <ul className="min-w-0 divide-y divide-white/15">
            {PRIVACY.points.map((point) => (
              <li
                key={point}
                className="flex items-start gap-4 py-[22px] first:pt-0 last:pb-0"
              >
                <span
                  aria-hidden="true"
                  className="flex size-[30px] flex-none items-center justify-center rounded-full bg-white/15"
                >
                  <CheckIcon size={16} weight="bold" />
                </span>
                <p className="text-[17px] leading-[1.55] font-medium">{point}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}