"use client"

import { useState } from "react"
import { MagnifyingGlassIcon, SpinnerIcon } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"
import type { CheckState } from "@/hooks/use-check"
import { Button } from "@/components/ui/button"
import { CheckResult } from "@/components/protect/check-result"
import { DocumentPicker } from "@/components/protect/document-picker"
import { ProofPicker } from "@/components/protect/proof-picker"
import { StepHeading } from "@/components/protect/step-heading"

type CheckFlowProps = {
  file: File | null
  onFileChange: (file: File | null) => void
  proofFiles: File[]
  onProofFilesChange: (files: File[]) => void
  state: CheckState
  onCheck: (file: File, proofFiles: File[]) => void
  onReset: () => void
}

export function CheckFlow({
  file,
  onFileChange,
  proofFiles,
  onProofFilesChange,
  state,
  onCheck,
  onReset,
}: CheckFlowProps) {
  const busy = state.status === "checking"

  // When the check ran, so a copied result carries the right date.
  const [checkedAt, setCheckedAt] = useState(() => new Date())

  function run() {
    if (!file || proofFiles.length === 0 || busy) return
    setCheckedAt(new Date())
    onCheck(file, proofFiles)
  }

  function startOver() {
    onReset()
    onFileChange(null)
    onProofFilesChange([])
  }

  if (state.status === "done" && file) {
    return (
      <CheckResult
        outcome={state.outcome}
        documentName={file.name}
        proofCount={proofFiles.length}
        checkedAt={checkedAt}
        onCheckAnother={startOver}
        onStartOver={startOver}
        // Back to the form with everything still filled in.
        onAddProofFile={onReset}
        onChooseAnotherCopy={() => {
          onReset()
          onFileChange(null)
        }}
        onChooseAnotherProofs={() => {
          onReset()
          onProofFilesChange([])
        }}
      />
    )
  }

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        run()
      }}
    >
      <StepHeading step={1} title="Add the document you found" />
      <div className="mt-4">
        <DocumentPicker
          file={file}
          onChange={onFileChange}
          dropTitle="Drop the document here"
          disabled={busy}
        />
      </div>

      {file && (
        <div className="mt-8 border-t border-line pt-7 animate-in fade-in slide-in-from-bottom-2 duration-300 motion-reduce:animate-none">
          <StepHeading step={2} title="Add your proof file" />
          <p className="mt-2 text-[15px] text-ink-soft">
            If you sealed for several companies, add all your proof files. We will try each one.
          </p>
          <div className="mt-4">
            <ProofPicker files={proofFiles} onChange={onProofFilesChange} disabled={busy} />
          </div>

          {proofFiles.length > 0 && (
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
                    Checking...
                  </>
                ) : (
                  <>
                    <MagnifyingGlassIcon size={22} weight="bold" aria-hidden="true" />
                    Check this document
                  </>
                )}
              </Button>
              <p className="mt-4 text-sm text-ink-soft">Checking happens here, on your device.</p>
            </div>
          )}
        </div>
      )}

      <p role="status" className="sr-only">
        {busy ? "Checking your document" : ""}
      </p>
    </form>
  )
}