"use client"

import { useState, type ChangeEvent } from "react"
import { FilePlusIcon } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"

type DropzoneProps = {
  /** Called with the files the person chose or dropped. Validation is the caller's job. */
  onFiles: (files: File[]) => void
  /** Value for the file input's accept attribute. */
  accept: string
  multiple?: boolean
  title: string
  hint: string
  disabled?: boolean
  /** Id of an element (such as an error message) that describes this control. */
  describedBy?: string
  className?: string
}

/**
 * A large, friendly area for choosing files by dropping or clicking.
 * A real file input sits invisibly over the whole area, so keyboard and
 * screen reader use work normally and dropping a file on it just works.
 */
export function Dropzone({
  onFiles,
  accept,
  multiple = false,
  title,
  hint,
  disabled = false,
  describedBy,
  className,
}: DropzoneProps) {
  const [dragging, setDragging] = useState(false)

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? [])
    // Clear the input so choosing the same file again still triggers a change.
    event.target.value = ""
    if (files.length > 0) onFiles(files)
  }

  return (
    <label
      data-dragging={dragging}
      className={cn(
        "dropzone relative sm:min-h-52",
        "has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-focus",
        disabled && "pointer-events-none opacity-60",
        className
      )}
      onDragEnter={() => setDragging(true)}
      onDragOver={() => setDragging(true)}
      onDragLeave={() => setDragging(false)}
      onDrop={() => setDragging(false)}
    >
      <span
        aria-hidden="true"
        className="mb-1 flex size-14 items-center justify-center rounded-full border border-tint-line bg-surface text-primary"
      >
        <FilePlusIcon size={26} />
      </span>
      <span className="font-heading text-[clamp(1.15rem,2.2vw,1.35rem)] font-bold tracking-tight">
        {title}
      </span>
      <span className="text-base text-ink-soft">
        or{" "}
        <span className="font-bold text-primary underline underline-offset-2">
          choose one from your device
        </span>
      </span>
      <span className="mt-2 text-sm text-ink-soft">{hint}</span>

      <input
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={disabled}
        onChange={handleChange}
        aria-describedby={describedBy}
        className="absolute inset-0 size-full cursor-pointer opacity-0 outline-none disabled:cursor-not-allowed border border-input bg-transparent px-2.5 py-1 text-base transition-colors outline-none file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-1"
      />
    </label>
  )
}
