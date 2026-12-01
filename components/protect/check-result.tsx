"use client"

import { useEffect, useRef, type ReactNode, type Ref } from "react"
import { toast } from "sonner"
import {
  CheckIcon,
  CopyIcon,
  KeyIcon,
  MagnifyingGlassIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react"

import { cn } from "@/lib/utils"
import { copyText } from "@/lib/clipboard"
import { formatLongDate } from "@/lib/format-date"
import { matchResultText } from "@/lib/result-text"
import type { CheckOutcome } from "@/hooks/use-check"
import { Button } from "@/components/ui/button"

type CheckResultProps = {
  outcome: CheckOutcome
  documentName: string
  proofCount: number
  checkedAt: Date
  onCheckAnother: () => void
  onAddProofFile: () => void
  onChooseAnotherCopy: () => void
  onChooseAnotherProofs: () => void
  onStartOver: () => void
}

const NEXT_STEPS = [
  "Keep this document and your proof file exactly as they are.",
  "Don’t open and re-save the document. Make a separate copy if you need one.",
  "This is technical evidence, not legal advice. How far it counts depends on where you live, so talk to a lawyer before you act.",
]

function Heading({ children, innerRef }: { children: ReactNode; innerRef: Ref<HTMLHeadingElement> }) {
  return (
    <h2
      ref={innerRef}
      tabIndex={-1}
      className="mt-[18px] text-[clamp(1.6rem,3.6vw,2.1rem)] leading-[1.1] tracking-[-0.02em] outline-none"
    >
      {children}
    </h2>
  )
}

function Actions({ children }: { children: ReactNode }) {
  return <div className="mt-7 flex flex-wrap gap-3">{children}</div>
}

const solid = "h-[52px] gap-2.5 rounded-[14px] px-6 font-bold"
const outline = "h-[52px] rounded-[14px] px-5 font-bold text-ink"

export function CheckResult({
  outcome,
  documentName,
  proofCount,
  checkedAt,
  onCheckAnother,
  onAddProofFile,
  onChooseAnotherCopy,
  onChooseAnotherProofs,
  onStartOver,
}: CheckResultProps) {
  const headingRef = useRef<HTMLHeadingElement>(null)

  // Move focus to the answer so screen readers read it and keyboard users start there.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true })
    headingRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" })
  }, [outcome.kind])

  async function copyResult() {
    if (outcome.kind !== "match") return
    const copied = await copyText(
      matchResultText({
        documentName,
        company: outcome.company,
        proofName: outcome.proofName,
        created: outcome.created,
        checkedAt,
      })
    )
    if (copied) toast.success("Result copied")
    else toast.error("We couldn’t copy that. Please select the text and copy it yourself.")
  }

  const countText = proofCount === 1 ? "1 proof file" : `${proofCount} proof files`

  return (
    <div>
      <p className="mb-5 text-[15px] leading-snug text-ink-soft">
        Checked <strong className="break-words text-ink">{documentName}</strong> against {countText}.
      </p>

      {outcome.kind === "match" && (
        <div>
          <div className="rounded-[22px] border border-tint-line bg-tint p-5 sm:p-8">
            <div className="flex items-center gap-3.5">
              <span
                aria-hidden="true"
                className="flex size-[54px] flex-none items-center justify-center rounded-full bg-primary text-canvas"
              >
                <CheckIcon size={28} weight="bold" />
              </span>
              <p className="text-[13px] font-bold tracking-[0.1em] text-primary uppercase">
                This copy was sealed for
              </p>
            </div>
            <h2
              ref={headingRef}
              tabIndex={-1}
              className="mt-4 text-[clamp(2rem,5vw,3rem)] leading-[1.05] tracking-[-0.025em] break-words outline-none"
            >
              {outcome.company}
            </h2>
            <dl className="mt-5 flex flex-wrap gap-x-9 gap-y-3.5">
              <div>
                <dt className="text-[13px] font-semibold text-ink-soft">Matched proof file</dt>
                <dd className="mt-0.5 text-base font-bold break-words">{outcome.proofName}</dd>
              </div>
              <div>
                <dt className="text-[13px] font-semibold text-ink-soft">Proof file created</dt>
                <dd className="mt-0.5 text-base font-bold">
                  {formatLongDate(outcome.created) ?? "Not recorded"}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-6">
            <h3 className="mb-3.5 text-xl tracking-[-0.01em]">What to do next</h3>
            <ul className="grid gap-3">
              {NEXT_STEPS.map((step) => (
                <li key={step} className="flex items-start gap-3">
                  <CheckIcon
                    size={22}
                    weight="bold"
                    aria-hidden="true"
                    className="mt-0.5 flex-none text-primary"
                  />
                  <p className="text-base leading-normal">{step}</p>
                </li>
              ))}
            </ul>
          </div>

          <Actions>
            <Button type="button" onClick={copyResult} className={solid}>
              <CopyIcon size={20} weight="bold" aria-hidden="true" />
              Copy result
            </Button>
            <Button type="button" variant="outline" onClick={onCheckAnother} className={outline}>
              Check another document
            </Button>
          </Actions>
        </div>
      )}

      {outcome.kind === "no-seal" && (
        <div>
          <div className="rounded-[22px] border border-line bg-surface p-5 sm:p-8">
            <span
              aria-hidden="true"
              className="flex size-[54px] items-center justify-center rounded-full border border-line bg-canvas text-ink-soft"
            >
              <MagnifyingGlassIcon size={26} />
            </span>
            <Heading innerRef={headingRef}>We couldn{"’"}t find a seal in this document</Heading>
            <p className="mt-3.5 text-base leading-relaxed text-ink-soft">
              It may never have been sealed with PhantomSeal, or the seal may have been removed.
              Retyping the text, heavy editing, photos and screenshots all remove it.
            </p>
            <div className="mt-5 rounded-[14px] border border-tint-line bg-tint/60 px-[18px] py-4">
              <p className="text-[15px] leading-relaxed">
                <strong>This does not mean the document is safe, or that nobody leaked it.</strong>{" "}
                It only means we couldn{"’"}t find a seal.
              </p>
            </div>
          </div>
          <Actions>
            <Button type="button" variant="outline" onClick={onCheckAnother} className={outline}>
              Check another document
            </Button>
          </Actions>
        </div>
      )}

      {outcome.kind === "no-match" && (
        <div>
          <div className="rounded-[22px] border-2 border-night bg-surface p-5 sm:p-8">
            <span
              aria-hidden="true"
              className="flex size-[54px] items-center justify-center rounded-full bg-night text-mint"
            >
              <KeyIcon size={26} />
            </span>
            <Heading innerRef={headingRef}>A seal is here, but it doesn{"’"}t match</Heading>
            <p className="mt-3.5 text-base leading-relaxed text-ink-soft">
              This document has a seal, but none of the proof files you added can read it. Either it
              was sealed for a company you haven{"’"}t added a proof file for, or the document was
              changed after it was sealed. We can{"’"}t tell which.
            </p>
          </div>
          <Actions>
            <Button type="button" onClick={onAddProofFile} className={solid}>
              Add another proof file
            </Button>
            <Button type="button" variant="outline" onClick={onStartOver} className={outline}>
              Start over
            </Button>
          </Actions>
        </div>
      )}

      {(outcome.kind === "unreadable" || outcome.kind === "unsupported") && (
        <div>
          <div role="alert" className="rounded-[22px] border border-danger-line bg-danger-bg p-5 sm:p-8">
            <span
              aria-hidden="true"
              className="flex size-[54px] items-center justify-center rounded-full border border-danger-line bg-surface text-danger"
            >
              <WarningCircleIcon size={26} weight="bold" />
            </span>
            <Heading innerRef={headingRef}>We couldn{"’"}t read this document</Heading>
            <p className="mt-3.5 text-base leading-relaxed text-ink-soft">
              {outcome.kind === "unsupported"
                ? "PhantomSeal can only check Word documents (.docx), PDFs and text files (.txt)."
                : "It may be damaged, or it may not be a Word, PDF or text file."}{" "}
              If you have the original copy you found, try that one.
            </p>
          </div>
          <Actions>
            <Button type="button" onClick={onChooseAnotherCopy} className={solid}>
              Choose another copy
            </Button>
            <Button type="button" variant="outline" onClick={onStartOver} className={outline}>
              Start over
            </Button>
          </Actions>
        </div>
      )}

      {outcome.kind === "bad-proofs" && (
        <div>
          <div role="alert" className="rounded-[22px] border border-danger-line bg-danger-bg p-5 sm:p-8">
            <span
              aria-hidden="true"
              className="flex size-[54px] items-center justify-center rounded-full border border-danger-line bg-surface text-danger"
            >
              <KeyIcon size={26} />
            </span>
            <Heading innerRef={headingRef}>
              {proofCount === 1
                ? "We couldn’t use your proof file"
                : "We couldn’t use your proof files"}
            </Heading>
            <p className="mt-3.5 text-base leading-relaxed text-ink-soft">
              Your document was not checked. A proof file ends in .phantomseal.json and was saved when
              you sealed a document. Please choose the one you saved.
            </p>
          </div>
          <Actions>
            <Button type="button" onClick={onChooseAnotherProofs} className={solid}>
              Choose another proof file
            </Button>
            <Button type="button" variant="outline" onClick={onStartOver} className={outline}>
              Start over
            </Button>
          </Actions>
        </div>
      )}

      {outcome.skipped.length > 0 && (
        <div className={cn("notice mt-6")} role="note">
          <WarningCircleIcon size={22} weight="bold" aria-hidden="true" className="mt-px flex-none" />
          <div className="min-w-0 text-[15px] leading-normal">
            <p className="font-bold">
              {outcome.skipped.length === 1
                ? "One proof file could not be used"
                : `${outcome.skipped.length} proof files could not be used`}
            </p>
            <ul className="mt-1 grid gap-1">
              {outcome.skipped.map((item, index) => (
                <li key={`${item.name}-${index}`} className="break-words">
                  <span className="font-semibold">{item.name}</span>: {item.reason}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}