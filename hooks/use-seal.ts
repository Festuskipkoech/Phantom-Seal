"use client"

import { useCallback, useRef, useState } from "react"

import { asDocumentBlob, downloadBlob, proofFileName } from "@/lib/download"
import { encodeDocument } from "@/lib/pipeline/encode"
import { sealErrorMessage } from "@/lib/seal-errors"

export type SealResult = {
  /** The sealed document, ready to download. Kept in memory only. */
  watermarkedFile: Blob
  /** The proof file contents. Kept in memory only. */
  keyFileJson: string
  /** The original file name, which the sealed copy keeps. */
  fileName: string
  /** True when the chosen document already carried a seal, which the new one replaced. */
  replacedSeal: boolean
  company: string
  sealedAt: Date
}

export type SealState =
  | { status: "idle" }
  | { status: "sealing" }
  | { status: "done"; result: SealResult }
  | { status: "error"; message: string }

export type SavedFiles = { proof: boolean; document: boolean }

// The pause between the two downloads of "Download both files".
const SECOND_DOWNLOAD_DELAY_MS = 350

const NOTHING_SAVED: SavedFiles = { proof: false, document: false }

// Sealing a small file is nearly instant. Keep the "sealing" state visible for
// a moment so the screen doesn't flash and the person can see that it worked.
const MIN_SEALING_MS = 600

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

/**
 * Runs the seal and holds everything that follows from it: the sealed file and
 * proof file (in memory only), which of them have been downloaded, and whether
 * the download window is open. Nothing leaves the device.
 */
export function useSeal() {
  const [state, setState] = useState<SealState>({ status: "idle" })
  const [saved, setSaved] = useState<SavedFiles>(NOTHING_SAVED)
  const [modalOpen, setModalOpen] = useState(false)
  // True once "Download both files" has been used.
  const [requested, setRequested] = useState(false)
  // True once the person says they have both files. Only then is leaving safe.
  const [confirmed, setConfirmed] = useState(false)
  // Cancels a pending second download if the person starts over in between.
  const secondDownload = useRef<number | null>(null)
  // Guards against a double click starting two seals at once.
  const running = useRef(false)

  const seal = useCallback(async (file: File, company: string) => {
    if (running.current) return
    running.current = true
    setState({ status: "sealing" })

    try {
      const [encoded] = await Promise.all([
        encodeDocument(file, company),
        wait(MIN_SEALING_MS),
      ])

      setSaved(NOTHING_SAVED)
      setRequested(false)
      setConfirmed(false)
      setModalOpen(true)
      setState({
        status: "done",
        result: {
          ...encoded,
          // The sealed copy keeps the name of the original.
          fileName: file.name,
          company,
          sealedAt: new Date(),
        },
      })
    } catch (error) {
      console.error("Sealing failed:", error)
      setState({ status: "error", message: sealErrorMessage(error) })
    } finally {
      running.current = false
    }
  }, [])

  const result = state.status === "done" ? state.result : null

  const downloadProof = useCallback(() => {
    if (!result) return
    const blob = new Blob([result.keyFileJson], { type: "application/json" })
    downloadBlob(blob, proofFileName(result.company, result.sealedAt))
    setSaved((current) => ({ ...current, proof: true }))
  }, [result])

  const downloadDocument = useCallback(() => {
    if (!result) return
    downloadBlob(
      asDocumentBlob(result.watermarkedFile, result.fileName),
      result.fileName
    )
    setSaved((current) => ({ ...current, document: true }))
  }, [result])

  /**
   * One button, two files. The proof file goes first because it can't be
   * recovered. The sealed document follows after a short pause, which keeps
   * browsers from treating the two downloads as one burst.
   */
  const downloadBoth = useCallback(() => {
    if (!result) return
    downloadProof()
    setRequested(true)

    if (secondDownload.current !== null) window.clearTimeout(secondDownload.current)
    secondDownload.current = window.setTimeout(() => {
      secondDownload.current = null
      downloadDocument()
    }, SECOND_DOWNLOAD_DELAY_MS)
  }, [result, downloadProof, downloadDocument])

  const confirmBoth = useCallback(() => setConfirmed(true), [])

  const closeModal = useCallback(() => setModalOpen(false), [])

  /** Back to the start. Drops the sealed file and proof file from memory. */
  const reset = useCallback(() => {
    if (secondDownload.current !== null) {
      window.clearTimeout(secondDownload.current)
      secondDownload.current = null
    }
    setState({ status: "idle" })
    setSaved(NOTHING_SAVED)
    setRequested(false)
    setConfirmed(false)
    setModalOpen(false)
  }, [])

  return {
    state,
    saved,
    requested,
    confirmed,
    modalOpen,
    seal,
    reset,
    downloadProof,
    downloadDocument,
    downloadBoth,
    confirmBoth,
    closeModal,
  }
}

export type SealController = ReturnType<typeof useSeal>