// Helpers for naming files and handing them to the browser's download.

const MIME_BY_EXTENSION: Record<string, string> = {
  ".docx":
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".pdf": "application/pdf",
  ".txt": "text/plain;charset=utf-8",
}

/** Makes a name safe for a file name: lower case, letters and digits, dashes between. */
function safeSegment(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40)
    .replace(/-+$/g, "")
}

function dateStamp(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${date.getFullYear()}-${month}-${day}`
}

/** For example "acme-corp-2026-11-30.phantomseal.json". */
export function proofFileName(company: string, date: Date): string {
  const name = safeSegment(company) || "sealed"
  return `${name}-${dateStamp(date)}.phantomseal.json`
}

/** Gives the sealed document the right file type, based on its name. */
export function asDocumentBlob(blob: Blob, fileName: string): Blob {
  const dot = fileName.lastIndexOf(".")
  const extension = dot === -1 ? "" : fileName.slice(dot).toLowerCase()
  const type = MIME_BY_EXTENSION[extension]
  return type ? new Blob([blob], { type }) : blob
}

/** Starts a download of in-memory data. Nothing is sent anywhere. */
export function downloadBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = fileName
  link.rel = "noopener"
  link.style.display = "none"
  document.body.appendChild(link)
  link.click()
  link.remove()
  // Give the browser time to start the download before releasing the data.
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000)
}
