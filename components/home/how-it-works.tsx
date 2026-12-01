import type { ComponentType } from "react";
import {
  FileArrowDownIcon,
  MagnifyingGlassIcon,
  SealCheckIcon,
} from "@phosphor-icons/react/dist/ssr";

import { SectionHeading } from "@/components/home/section-heading";

// The three steps. Edit the wording here.
const HEADING = {
  eyebrow: "How it works",
  title: "Three steps. About a minute.",
};

const STEPS: {
  icon: ComponentType<{
    size?: number;
    weight?: "regular";
    className?: string;
  }>;
  when: string;
  title: string;
  text: string;
}[] = [
  {
    icon: SealCheckIcon,
    when: "Before you send",
    title: "Seal it",
    text: "Choose your CV, contract or letter, then type the name of the company you’re sending it to. The document looks exactly the same afterwards.",
  },
  {
    icon: FileArrowDownIcon,
    when: "Right after",
    title: "Keep your proof file",
    text: "You get two things: the sealed document to send, and a small proof file to keep. Think of it as your receipt, and store it somewhere safe.",
  },
  {
    icon: MagnifyingGlassIcon,
    when: "Only if it leaks",
    title: "Check the copy",
    text: "Found a copy where it shouldn’t be? Add it here with your proof file. We’ll show you which company that copy was sealed for.",
  },
];

export function HowItWorks() {
  return (
    // Starts grey (joining the trust strip's grey bottom) and ends white.
    // The cards straddle the colour change.
    <section
      id="how"
      aria-labelledby="how-title"
      className="section-split-canvas scroll-mt-4 [--split:72%]"
    >
      <div className="page py-[clamp(56px,8vw,104px)]">
        <SectionHeading
          eyebrow={HEADING.eyebrow}
          title={HEADING.title}
          titleId="how-title"
        />

        <ol className="mt-6 grid gap-5 sm:mt-11 min-[900px]:grid-cols-3">
          {STEPS.map(({ icon: Icon, when, title, text }, index) => (
            <li
              key={title}
              className="rounded-[12px] border border-canvas bg-white p-6 shadow-md sm:p-[30px]"
            >
              <div className="flex items-center justify-between gap-3.5">
                <div className="flex items-center gap-3.5">
                  <span className="flex size-[42px] flex-none items-center justify-center rounded-full bg-primary font-heading text-xl font-bold text-canvas">
                    {index + 1}
                  </span>
                  <span className="text-[13px] font-semibold text-ink-soft">
                    {when}
                  </span>
                </div>
                <span
                  aria-hidden="true"
                  className="flex size-10 flex-none items-center justify-center rounded-xl bg-tint text-primary"
                >
                  <Icon size={22} weight="regular" />
                </span>
              </div>

              <h3 className="mt-[22px] mb-2.5 text-2xl leading-[1.15] tracking-[-0.01em]">
                {title}
              </h3>
              <p className="text-base leading-relaxed text-ink-soft">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
