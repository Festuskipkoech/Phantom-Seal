"use client"

import { CheckCircleIcon } from "@phosphor-icons/react"

import type { SealResult } from "@/hooks/use-seal"
import { Button } from "@/components/ui/button"
import { DownloadPanel, type DownloadControls } from "@/components/protect/download-panel"

type SealSuccessProps = {
  result: SealResult
  controls: DownloadControls
  onSealAnother: () => void
}

/** What the person sees after sealing. The files stay here until they leave. */
export function SealSuccess({ result, controls, onSealAnother }: SealSuccessProps) {
  return (
    <div>
      <div className="text-center">
        <CheckCircleIcon
          size={52}
          weight="fill"
          aria-hidden="true"
          className="mx-auto text-primary"
        />
        <h2 className="mt-4 text-[clamp(1.5rem,3.4vw,1.9rem)]">Your document is sealed</h2>
        <p className="mx-auto mt-2 max-w-[30em] text-ink-soft">
          Sealed for <strong className="text-ink">{result.company}</strong>. Save both files
          below.
        </p>
      </div>

      <div className="mx-auto mt-7 grid max-w-[560px] gap-3.5">
        <DownloadPanel result={result} controls={controls} />

        <Button
          type="button"
          variant="outline"
          onClick={onSealAnother}
          className="mt-1 h-[52px] w-full rounded-[14px] font-bold text-ink sm:mx-auto sm:w-auto sm:px-7"
        >
          Seal another document
        </Button>
      </div>
    </div>
  )
}