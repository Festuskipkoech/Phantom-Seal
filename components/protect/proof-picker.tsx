"use client"

import { useId, useState } from "react"
import { LockSimpleIcon, PlusIcon, WarningCircleIcon } from "@phosphor-icons/react"

import { formatBytes } from "@/lib/files"
import { PROOF_ACCEPT_ATTRIBUTE, sameFile, validateProofChoice } from "@/lib/proof-file"
import { Dropzone } from "@/components/protect/dropzone"
import { FileChip } from "@/components/protect/file-chip"

type ProofPickerProps = {
  files: File[]
  onChange: (files: File[]) => void
  disabled?: boolean
}

/**
 * Choose one or more proof files. People who seal for several companies keep
 * several proof files, and a check tries each one in turn.
 */
export function ProofPicker({ files, onChange, disabled }: ProofPickerProps) {
  const errorId = useId()
  const inputId = useId()
  const [error, setError] = useState<string | null>(null)

  function handleFiles(chosen: File[]) {
    const problems: string[] = []
    const next = [...files]

    for (const file of chosen) {
      const problem = validateProofChoice(file)
      if (problem) problems.push(problem)
      else if (!next.some((existing) => sameFile(existing, file))) next.push(file)
    }

    setError(problems.length > 0 ? problems.join(" ") : null)
    if (next.length !== files.length) onChange(next)
  }

  function remove(index: number) {
    setError(null)
    onChange(files.filter((_, i) => i !== index))
  }

  const errorMessage = error && (
    <p
      id={errorId}
      role="alert"
      className="mt-3 flex items-start gap-2 text-[15px] leading-normal font-semibold text-danger"
    >
      <WarningCircleIcon size={20} weight="bold" aria-hidden="true" className="mt-px flex-none" />
      {error}
    </p>
  )

  if (files.length === 0) {
    return (
      <div>
        <Dropzone
          onFiles={handleFiles}
          accept={PROOF_ACCEPT_ATTRIBUTE}
          multiple
          title="Drop your proof file here"
          hint="The file you saved when you sealed the document"
          disabled={disabled}
          describedBy={error ? errorId : undefined}
        />
        {errorMessage}
        <p className="mt-3.5 flex items-center gap-2 text-sm text-ink-soft">
          <LockSimpleIcon size={16} weight="bold" aria-hidden="true" className="flex-none text-primary" />
          Stays on your device. Nothing is uploaded.
        </p>
      </div>
    )
  }

  return (
    <div>
      <ul className="grid gap-2.5">
        {files.map((file, index) => (
          <li key={`${file.name}-${file.size}-${file.lastModified}`}>
            <FileChip
              file={file}
              description={`Proof file · ${formatBytes(file.size)}`}
              onRemove={() => remove(index)}
              disabled={disabled}
            />
          </li>
        ))}
      </ul>

      <label
        htmlFor={inputId}
        className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-control px-3 text-[15px] font-bold text-primary underline underline-offset-2 transition-colors hover:bg-tint has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
        aria-disabled={disabled}
      >
        <PlusIcon size={18} weight="bold" aria-hidden="true" />
        Add another proof file
        <input
          id={inputId}
          type="file"
          accept={PROOF_ACCEPT_ATTRIBUTE}
          multiple
          disabled={disabled}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => {
            const chosen = Array.from(event.target.files ?? [])
            event.target.value = ""
            if (chosen.length > 0) handleFiles(chosen)
          }}
          className="sr-only"
        />
      </label>
      {errorMessage}
    </div>
  )
}