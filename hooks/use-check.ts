"use client"

import { useCallback, useRef, useState } from "react"

import { classifyCheckError } from "@/lib/check-errors"
import { parseProofText, type ProofSummary } from "@/lib/proof-file"
import { decodeDocument } from "@/lib/pipeline/decode"

/** A proof file that could not be used, with the reason in plain words. */
export type SkippedProof = { name: string; reason: string }

export type CheckOutcome =
  /** A proof file opened the seal. The date comes from that proof file. */
  | { kind: "match"; company: string; created: string; proofName: string; skipped: SkippedProof[] }
  | { kind: "no-seal"; skipped: SkippedProof[] }
  | { kind: "no-match"; tried: number; skipped: SkippedProof[] }
  | { kind: "unreadable"; skipped: SkippedProof[] }
  | { kind: "unsupported"; skipped: SkippedProof[] }
  /** None of the proof files could be used, so the document was never tested. */
  | { kind: "bad-proofs"; skipped: SkippedProof[] }

export type CheckState =
  | { status: "idle" }
  | { status: "checking" }
  | { status: "done"; outcome: CheckOutcome }

const MIN_CHECKING_MS = 600
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

type ReadyProof = { name: string; text: string; summary: ProofSummary }

/** Reads each proof file and sorts them into usable and unusable. */
async function readProofs(files: File[]) {
  const ready: ReadyProof[] = []
  const skipped: SkippedProof[] = []

  for (const file of files) {
    try {
      const text = await file.text()
      const parsed = parseProofText(text)
      if (parsed.ok) ready.push({ name: file.name, text, summary: parsed.summary })
      else skipped.push({ name: file.name, reason: parsed.reason })
    } catch {
      skipped.push({ name: file.name, reason: "It could not be read." })
    }
  }

  return { ready, skipped }
}

async function run(document: File, proofFiles: File[]): Promise<CheckOutcome> {
  const { ready, skipped } = await readProofs(proofFiles)

  if (ready.length === 0) return { kind: "bad-proofs", skipped }

  let tried = 0

  for (const proof of ready) {
    try {
      const found = await decodeDocument(document, proof.text)
      return {
        kind: "match",
        company: found.company,
        // The date is what the proof file says. The document does not prove it.
        created: found.created || proof.summary.created,
        proofName: proof.name,
        skipped,
      }
    } catch (error) {
      const failure = classifyCheckError(error)

      // These describe the document, so other proof files can't change them.
      if (failure === "no-seal") return { kind: "no-seal", skipped }
      if (failure === "unsupported") return { kind: "unsupported", skipped }
      if (failure === "unreadable") {
        console.error("Check failed:", error)
        return { kind: "unreadable", skipped }
      }

      if (failure === "bad-proof") {
        skipped.push({ name: proof.name, reason: "It could not be used to check this document." })
      } else {
        tried += 1
      }
    }
  }

  if (tried === 0) return { kind: "bad-proofs", skipped }
  return { kind: "no-match", tried, skipped }
}

/** Runs a check and holds its result. Nothing leaves the device. */
export function useCheck() {
  const [state, setState] = useState<CheckState>({ status: "idle" })
  const running = useRef(false)
  // Bumped on reset so a check that finishes late can't bring its result back.
  const generation = useRef(0)

  const check = useCallback(async (document: File, proofFiles: File[]) => {
    if (running.current) return
    running.current = true
    const mine = generation.current
    setState({ status: "checking" })

    try {
      const [outcome] = await Promise.all([run(document, proofFiles), wait(MIN_CHECKING_MS)])
      if (mine === generation.current) setState({ status: "done", outcome })
    } catch (error) {
      console.error("Check failed:", error)
      if (mine === generation.current) {
        setState({ status: "done", outcome: { kind: "unreadable", skipped: [] } })
      }
    } finally {
      if (mine === generation.current) running.current = false
    }
  }, [])

  const reset = useCallback(() => {
    generation.current += 1
    running.current = false
    setState({ status: "idle" })
  }, [])

  return { state, check, reset }
}