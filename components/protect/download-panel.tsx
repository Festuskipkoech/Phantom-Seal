"use client"

import { useId, useState } from "react"
import {
  CheckCircleIcon,
  CheckIcon,
  DownloadSimpleIcon,
  InfoIcon,
  KeyIcon,
  FileTextIcon,
} from "@phosphor-icons/react"

import { cn } from "@/lib/utils"
import { proofFileName } from "@/lib/download"
import type { SavedFiles, SealResult } from "@/hooks/use-seal"
import { Button } from "@/components/ui/button"

/** Everything the panel needs from the seal hook. */
export type DownloadControls = {
  saved: SavedFiles
  requested: boolean
  confirmed: boolean
  onDownloadBoth: () => void
  onDownloadProof: () => void
  onDownloadDocument: () => void
  onConfirm: () => void
}

type DownloadPanelProps = {
  result: SealResult
  controls: DownloadControls
}

type MissingChoice = "proof" | "document"

const big = "h-[54px] w-full gap-2.5 rounded-[14px] px-5 font-bold"

function FileRow({
  icon: Icon,
  title,
  rule,
  detail,
  fileName,
  saved,
}: {
  icon: typeof KeyIcon
  title: string
  rule: string
  detail: string
  fileName: string
  saved: boolean
}) {
  return (
    <li className="flex items-start gap-3.5 rounded-[16px] border border-tint/60 bg-tint/60 p-4 shadow-md">
      <span
        aria-hidden="true"
        className="flex size-11 flex-none items-center justify-center rounded-[9px] border border-surface bg-surface text-primary"
      >
        <Icon size={22} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-base leading-tight font-bold">{title}</p>
        <p className="mt-0.5 text-sm font-bold text-primary">{rule}</p>
        <p className="mt-1 text-[15px] leading-normal text-ink-soft">{detail}</p>
        <p className="mt-1.5 text-sm break-words text-ink-soft">{fileName}</p>
      </div>
      {/* <span
        className={cn(
          "mt-0.5 flex size-7 flex-none items-center justify-center rounded-full border",
          saved
            ? "border-primary bg-primary text-canvas"
            : "border-tint-line bg-surface text-transparent"
        )}
      >
        <CheckIcon size={16} weight="bold" aria-hidden="true" />
        <span className="sr-only">{saved ? "Downloaded" : "Not downloaded yet"}</span>
      </span> */}
    </li>
  )
}

/**
 * Everything about getting the two files: the one-click download, the
 * "did both arrive?" question, and the one-file-at-a-time fallback.
 */
export function DownloadPanel({ result, controls }: DownloadPanelProps) {
  const groupName = useId()
  const [view, setView] = useState<"question" | "missing">("question")
  const [choice, setChoice] = useState<MissingChoice | null>(null)
  // After a one-file download the question is asked again.
  const [retrying, setRetrying] = useState(false)

  const proofName = proofFileName(result.company, result.sealedAt)

  function downloadChosen() {
    if (!choice) return
    if (choice === "proof") controls.onDownloadProof()
    else controls.onDownloadDocument()
    setChoice(null)
    setRetrying(true)
    setView("question")
  }

  const options: { value: MissingChoice; label: string; name: string }[] = [
    { value: "proof", label: "Proof file", name: proofName },
    { value: "document", label: "Sealed document", name: result.fileName },
  ]

  return (
    <div className="grid gap-4">
      {result.replacedSeal && (
        <div className="notice" role="note">
          <InfoIcon size={22} weight="bold" aria-hidden="true" className="mt-px flex-none" />
          <div className="min-w-0 text-[15px] leading-normal">
            <p className="font-bold">This document already had a seal</p>
            <p className="mt-0.5 text-ink-soft">
              We replaced it, so this copy is now sealed only for {result.company}. Copies you
              sent earlier keep their old seal.
            </p>
          </div>
        </div>
      )}

      <ul className="grid gap-3">
        <FileRow
          icon={KeyIcon}
          title="Proof file"
          rule="Keep it. Never send it."
          detail="You need it to check a leaked copy later. It can&rsquo;t be recovered if it&rsquo;s lost."
          fileName={proofName}
          saved={controls.saved.proof}
        />
        <FileRow
          icon={FileTextIcon}
          title="Sealed document"
          rule="Send this one."
          detail={`It looks exactly like your original. Send this copy to ${result.company}.`}
          fileName={result.fileName}
          saved={controls.saved.document}
        />
      </ul>

      {!controls.requested && (
        <div>
          <Button type="button" onClick={controls.onDownloadBoth} className={big}>
            <DownloadSimpleIcon size={20} weight="bold" aria-hidden="true" />
            Download both files
          </Button>
          <p className="mt-3 text-center text-sm leading-normal text-ink-soft">
            Your browser may ask to allow two downloads. Choose Allow.
          </p>
        </div>
      )}

      {controls.requested && !controls.confirmed && (
        <div
          aria-live="polite"
          className="rounded-xl border border-surface bg-surface p-4 sm:p-5 shadow-md hover:shadow-xl"
        >
          {view === "question" && (
            <div>
              <p className="text-lg leading-tight font-bold tracking-[-0.01em]">
                {retrying ? "Do you have both files now?" : "Did both files arrive?"}
              </p>
              <p className="mt-1 text-[15px] leading-normal text-ink-soft">
                Look in your Downloads folder. You should see both files above.
              </p>
              <div className="mt-4 grid gap-2.5">
                <Button type="button" onClick={controls.onConfirm} className={big}>
                  <CheckCircleIcon size={20} weight="bold" aria-hidden="true" />
                  Yes, I have both
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setView("missing")}
                  className="h-[50px] w-full rounded-[14px] font-bold text-ink"
                >
                  {retrying ? "Still missing a file" : "A file is missing"}
                </Button>
              </div>
            </div>
          )}

          {view === "missing" && (
            <fieldset>
              <legend className="text-lg leading-tight font-bold tracking-[-0.01em]">
                Which file didn&rsquo;t arrive?
              </legend>
              <p className="mt-1 text-[15px] leading-normal text-ink-soft">
                Choose one. If both are missing, get one now and the other next.
              </p>

              <div className="mt-4 grid gap-2.5">
                {options.map((option) => (
                  <label
                    key={option.value}
                    className={cn(
                      "flex cursor-pointer items-start gap-3 rounded-md border border-tint bg-white p-3.5 transition-colors",
                      "has-[:checked]:border-tint has-[:checked]:bg-tint",
                      "has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus"
                    )}
                  >
                    <input
                      type="radio"
                      name={groupName}
                      value={option.value}
                      checked={choice === option.value}
                      onChange={() => setChoice(option.value)}
                      className="mt-0.5 size-5 flex-none accent-primary"
                    />
                    <span className="min-w-0">
                      <span className="block text-base leading-tight font-bold">
                        {option.label}
                      </span>
                      <span className="mt-0.5 block text-sm break-words text-ink-soft">
                        {option.name}
                      </span>
                    </span>
                  </label>
                ))}
              </div>

              <div className="mt-4 grid gap-2.5">
                <Button
                  type="button"
                  onClick={downloadChosen}
                  disabled={choice === null}
                  className={big}
                >
                  <DownloadSimpleIcon size={20} weight="bold" aria-hidden="true" />
                  {choice === "proof"
                    ? "Download proof file"
                    : choice === "document"
                      ? "Download sealed document"
                      : "Choose a file first"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setChoice(null)
                    setView("question")
                  }}
                  className="h-[50px] w-full rounded-[14px] font-bold text-ink"
                >
                  Back
                </Button>
              </div>
            </fieldset>
          )}
        </div>
      )}

      {controls.confirmed && (
        <div className="grid gap-3">
          <p className="flex items-start gap-2.5 text-[15px] leading-normal font-medium">
            <CheckCircleIcon
              size={22}
              weight="fill"
              aria-hidden="true"
              className="mt-px flex-none text-primary"
            />
            You have both files. Keep your proof file somewhere safe.
          </p>
          <button
            type="button"
            onClick={controls.onDownloadBoth}
            className="min-h-11 self-start rounded-control px-1 text-[15px] font-bold text-primary underline underline-offset-2 hover:bg-tint"
          >
            Download both files again
          </button>
        </div>
      )}
    </div>
  )
}