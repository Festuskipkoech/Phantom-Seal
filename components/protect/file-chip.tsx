import { FileTextIcon } from "@phosphor-icons/react/dist/ssr"

import { cn } from "@/lib/utils"
import { describeFile } from "@/lib/files"

type FileChipProps = {
  file: File
  onRemove: () => void
  /** Replaces the default "Word document · 84 KB" line. */
  description?: string
  disabled?: boolean
  className?: string
}

/** Shows a chosen file with its name, a short description and a Remove button. */
export function FileChip({ file, onRemove, disabled, description, className }: FileChipProps) {
  return (
    <div
      className={cn(
        "flex items-center gap-3.5 rounded-[12px] border border-white bg-tint/80 px-4 py-3.5",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="flex size-11 flex-none items-center justify-center rounded-md border border-surface bg-surface text-primary"
      >
        <FileTextIcon size={22} />
      </span>

      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-bold" title={file.name}>
          {file.name}
        </p>
        <p className="mt-0.5 text-sm text-ink-soft">{description ?? describeFile(file)}</p>
      </div>

      <button
        type="button"
        onClick={onRemove}
        disabled={disabled}
        aria-label={`Remove ${file.name}`}
        className="min-h-11 flex-none rounded-control px-3 text-[15px] font-bold text-primary underline underline-offset-2 transition-colors hover:bg-tint disabled:cursor-not-allowed disabled:opacity-50"
      >
        Remove
      </button>
    </div>
  )
}