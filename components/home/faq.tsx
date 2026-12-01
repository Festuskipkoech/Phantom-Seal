import { CaretDownIcon } from "@phosphor-icons/react/dist/ssr"

import { SectionHeading } from "@/components/home/section-heading"

// Questions and answers. Edit or add items here.
const FAQ = {
  title: "Questions people ask",
  items: [
    {
      q: "Will the company know I sealed my document?",
      a: "Not unless they go looking. The mark is invisible, so the document looks and reads exactly the same. Someone who knew the technique could spot that something is hidden in it, but without your proof file they can’t read what it says.",
    },
    {
      q: "What if I lose my proof file?",
      a: "The seal can’t be read without it, and we can’t get it back for you, because we never keep a copy of anything. Save it somewhere safe as soon as you download it, such as a private folder or a password manager.",
    },
    {
      q: "Which kinds of document work?",
      a: "Word documents (.docx), PDFs and plain text files. Word and text files hold the seal best. A seal on a PDF is easier to strip out, so choose Word if you have the option.",
    },
    {
      q: "Does the seal survive if the company edits my document?",
      a: "Small edits, copying and pasting, and turning a Word file into a PDF often keep it, but nothing is guaranteed. Heavy editing can remove it, and retyping the document from scratch always will.",
    },
  ],
}

export function Faq() {
  return (
    // Starts grey (joining the limits section's grey bottom), ends white.
    // The list sits in a card that straddles the colour change.
    <section
      aria-labelledby="faq-title"
      className="section-split-canvas [--split:60%]"
    >
      <div className="page py-[clamp(56px,8vw,104px)]">
        <div className="mx-auto max-w-[800px]">
          <SectionHeading title={FAQ.title} titleId="faq-title" />

          <div className="mt-8 rounded-[16px] border border-white bg-surface px-5 shadow-md sm:mt-9 sm:px-8">
            {FAQ.items.map((item, index) => (
              <details
                key={item.q}
                // The first answer starts open so the section never looks empty.
                open={index === 0}
                className="group border-b border-line last:border-b-0"
              >
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-5 font-heading text-[clamp(1.1rem,2vw,1.3rem)] leading-snug font-semibold [&::-webkit-details-marker]:hidden">
                  <span>{item.q}</span>
                  <CaretDownIcon
                    size={22}
                    weight="bold"
                    aria-hidden="true"
                    className="flex-none text-primary transition-transform duration-200 group-open:rotate-180"
                  />
                </summary>
                <p className="pb-6 text-base leading-[1.65] text-ink-soft">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}