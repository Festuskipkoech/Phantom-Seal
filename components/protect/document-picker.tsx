"use client"

import { useId, useState } from "react"
import { LockSimpleIcon, WarningCircleIcon } from "@phosphor-icons/react"

import { ACCEPT_ATTRIBUTE, validateDocument } from "@/lib/files"
import { Dropzone } from "@/components/protect/dropzone"
import { FileChip } from "@/components/protect/file-chip"

type DocumentPickerProps = {
  file: File | null
  onChange: (file: File | null) => void
  /** Headline inside the drop area, for example "Drop your document here". */
  dropTitle: string
  disabled?: boolean
}

/**
 * Choose one document. Shows the drop area until a valid file is chosen,
 * then shows the file with a Remove button. Problems are shown right under
 * the drop area, in plain words.
 */
export function DocumentPicker({
  file,
  onChange,
  dropTitle,
  disabled,
}: DocumentPickerProps) {
  const errorId = useId()
  const [error, setError] = useState<string | null>(null)

  function handleFiles(files: File[]) {
    const chosen = files[0]
    const problem = validateDocument(chosen)

    if (problem) {
      setError(problem)
      return
    }

    setError(null)
    onChange(chosen)
  }

  function handleRemove() {
    setError(null)
    onChange(null)
  }

  if (file) {
    return <FileChip file={file} onRemove={handleRemove} disabled={disabled} />
  }

  return (
    <div>
      <Dropzone
        onFiles={handleFiles}
        accept={ACCEPT_ATTRIBUTE}
        title={dropTitle}
        hint="Word, PDF or text files"
        disabled={disabled}
        describedBy={error ? errorId : undefined}
      />

      {error && (
        <p
          id={errorId}
          role="alert"
          className="mt-3 flex items-start gap-2 text-[15px] leading-normal font-semibold text-danger"
        >
          <WarningCircleIcon
            size={20}
            weight="bold"
            aria-hidden="true"
            className="mt-px flex-none"
          />
          {error}
        </p>
      )}

      <p className="mt-3.5 flex items-center gap-2 text-sm text-ink-soft">
        <LockSimpleIcon
          size={16}
          weight="bold"
          aria-hidden="true"
          className="flex-none text-primary"
        />
        Stays on your device. Nothing is uploaded.
      </p>
    </div>
  )
}
