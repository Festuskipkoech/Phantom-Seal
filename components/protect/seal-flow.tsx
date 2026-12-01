"use client"

import { useRef, useState, type SubmitEvent } from "react"
import {
  SealCheckIcon,
  SpinnerIcon,
  WarningCircleIcon,
} from "@phosphor-icons/react"

import { cn } from "@/lib/utils"
import { normalizeCompany, validateCompany } from "@/lib/company"
import type { SealState } from "@/hooks/use-seal"
import { Button } from "@/components/ui/button"
import { CompanyField } from "@/components/protect/company-field"
import { DocumentPicker } from "@/components/protect/document-picker"
import type { DownloadControls } from "@/components/protect/download-panel"
import { SealSuccess } from "@/components/protect/seal-success"
import { StepHeading } from "@/components/protect/step-heading"

type SealFlowProps = {
  file: File | null
  onFileChange: (file: File | null) => void
  company: string
  onCompanyChange: (company: string) => void
  state: SealState
  downloads: DownloadControls
  onSeal: (file: File, company: string) => void
  onReset: () => void
  /** Called when the person asks to start over. The parent may ask first. */
  onSealAnother: () => void
}

export function SealFlow({
  file,
  onFileChange,
  company,
  onCompanyChange,
  state,
  downloads,
  onSeal,
  onReset,
  onSealAnother,
}: SealFlowProps) {
  const companyInput = useRef<HTMLInputElement>(null)
  // Only show the "please type a name" message after the person tries to seal.
  const [attempted, setAttempted] = useState(false)

  const busy = state.status === "sealing"
  const companyError = attempted ? validateCompany(company) : null

  function changeFile(next: File | null) {
    if (state.status === "error") onReset()
    onFileChange(next)
  }

  function changeCompany(next: string) {
    if (state.status === "error") onReset()
    onCompanyChange(next)
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!file || busy) return

    setAttempted(true)
    if (validateCompany(company)) {
      companyInput.current?.focus()
      return
    }

    // The name is valid, so the next fresh form must not start with an error.
    setAttempted(false)
    onSeal(file, normalizeCompany(company))
  }

  if (state.status === "done") {
    return (
      <SealSuccess
        result={state.result}
        controls={downloads}
        onSealAnother={onSealAnother}
      />
    )
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <StepHeading step={1} title="Choose your document" />
      <div className="mt-4">
        <DocumentPicker
          file={file}
          onChange={changeFile}
          dropTitle="Drop your document here"
          disabled={busy}
        />
      </div>

      {file && (
        <div className="mt-8 border-t border-line pt-7 animate-in fade-in slide-in-from-bottom-2 duration-300 motion-reduce:animate-none">
          <StepHeading step={2} title="Who is it for?" />
          <div className="mt-4">
            <CompanyField
              value={company}
              onChange={changeCompany}
              error={companyError}
              disabled={busy}
              inputRef={companyInput}
            />
          </div>

          <div className="mt-7">
            <Button
              type="submit"
              disabled={busy}
              aria-busy={busy}
              className={cn(
                "h-[54px] w-full gap-2.5 rounded-[14px] px-7 text-[17px] font-bold sm:w-auto",
                busy && "disabled:opacity-100"
              )}
            >
              {busy ? (
                <>
                  <SpinnerIcon
                    size={22}
                    weight="bold"
                    aria-hidden="true"
                    className="animate-spin motion-reduce:animate-none"
                  />
                  Sealing your document...
                </>
              ) : (
                <>
                  <SealCheckIcon size={22} weight="bold" aria-hidden="true" />
                  Seal my document
                </>
              )}
            </Button>

            {state.status === "error" && (
              <div role="alert" className="notice notice-error mt-4">
                <WarningCircleIcon
                  size={22}
                  weight="bold"
                  aria-hidden="true"
                  className="mt-px flex-none"
                />
                <p className="text-[15px] leading-normal font-medium">
                  {state.message}
                </p>
              </div>
            )}

            <p className="mt-4 text-sm text-ink-soft">
              Sealing happens here, on your device.
            </p>
          </div>
        </div>
      )}

      {/* Announces progress to screen readers. */}
      <p role="status" className="sr-only">
        {busy ? "Sealing your document" : ""}
      </p>
    </form>
  )
}