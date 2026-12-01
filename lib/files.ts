// Shared rules and helpers for the documents people choose.

export const ACCEPTED_EXTENSIONS = [".docx", ".pdf", ".txt"] as const

/** Value for an <input type="file" accept="..."> attribute. */
export const ACCEPT_ATTRIBUTE = ACCEPTED_EXTENSIONS.join(",")

/** Documents are read into memory in the browser, so keep a sensible ceiling. */
export const MAX_DOCUMENT_BYTES = 25 * 1024 * 1024

const KIND_BY_EXTENSION: Record<string, string> = {
  ".docx": "Word document",
  ".pdf": "PDF",
  ".txt": "Text file",
}

export function extensionOf(fileName: string): string {
  const dot = fileName.lastIndexOf(".")
  return dot === -1 ? "" : fileName.slice(dot).toLowerCase()
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} bytes`
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** A short plain-language description, for example "Word document · 84 KB". */
export function describeFile(file: File): string {
  const kind = KIND_BY_EXTENSION[extensionOf(file.name)] ?? "File"
  return `${kind} · ${formatBytes(file.size)}`
}

/**
 * Checks a chosen document. Returns a friendly message to show the person,
 * or null when the file is fine.
 */
export function validateDocument(file: File): string | null {
  const extension = extensionOf(file.name)

  if (extension === ".doc") {
    return "Older Word files (.doc) can’t be used. Open it in Word, choose Save As, and pick Word Document (.docx)."
  }

  if (!(ACCEPTED_EXTENSIONS as readonly string[]).includes(extension)) {
    return "That kind of file isn’t supported yet. Please choose a Word document (.docx), a PDF or a text file (.txt)."
  }

  if (file.size === 0) {
    return "This file is empty. Please choose a different one."
  }

  if (file.size > MAX_DOCUMENT_BYTES) {
    return `This file is too large (${formatBytes(file.size)}). The limit is ${formatBytes(MAX_DOCUMENT_BYTES)}.`
  }

  return null
}
