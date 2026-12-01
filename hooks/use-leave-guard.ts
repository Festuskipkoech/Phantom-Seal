"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"

/** What the person tried to do that would lose their files. */
export type LeavePrompt =
  | { kind: "link"; href: string }
  | { kind: "back" }
  | { kind: "action"; proceed: () => void }

/**
 * While `active` is true, protects against losing the proof file by accident.
 *
 * - Closing the tab, reloading or typing a new address: the browser's own
 *   "leave site?" warning.
 * - Clicking a link to another page of this site: stopped, and `prompt` is set
 *   so the page can ask.
 * - The browser's Back button: stopped the same way.
 * - Anything the page does itself that would discard the files: wrap it in
 *   `guardAction` and it asks first.
 *
 * The page shows a dialog for `prompt` and calls `confirm` or `cancel`.
 */
export function useLeaveGuard(active: boolean) {
  const router = useRouter()
  const [prompt, setPrompt] = useState<LeavePrompt | null>(null)
  // Set once the person has agreed to leave, so our own guards step aside.
  const released = useRef(false)
  const guardPushed = useRef(false)

  // Reload, close or a new address.
  useEffect(() => {
    if (!active) return
    released.current = false

    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (released.current) return
      // preventDefault is the current way to ask for the browser's warning.
      // The old returnValue property is deprecated and no longer needed.
      event.preventDefault()
    }

    window.addEventListener("beforeunload", onBeforeUnload)
    return () => window.removeEventListener("beforeunload", onBeforeUnload)
  }, [active])

  // Clicking a link to another page of this site.
  useEffect(() => {
    if (!active) return

    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

      const target = event.target
      if (!(target instanceof Element)) return

      const anchor = target.closest("a")
      if (!anchor) return
      // Downloads and links that open a new tab don't leave this page.
      if (anchor.hasAttribute("download")) return
      if (anchor.target && anchor.target !== "_self") return

      const url = new URL(anchor.href, window.location.href)
      if (url.origin !== window.location.origin) return
      // Staying on this page (a different tab or an in-page link) is fine.
      if (url.pathname === window.location.pathname) return

      event.preventDefault()
      event.stopPropagation()
      setPrompt({ kind: "link", href: `${url.pathname}${url.search}${url.hash}` })
    }

    // Capture phase, so this runs before the site's own link handling.
    document.addEventListener("click", onClick, true)
    return () => document.removeEventListener("click", onClick, true)
  }, [active])

  // The Back button. One extra history entry is added, so pressing Back lands
  // on this same page, where we can ask before really going back.
  useEffect(() => {
    if (!active) {
      guardPushed.current = false
      return
    }

    if (!guardPushed.current) {
      window.history.pushState({ phantomSealGuard: true }, "", window.location.href)
      guardPushed.current = true
    }

    const onPopState = () => {
      if (released.current) return
      window.history.pushState({ phantomSealGuard: true }, "", window.location.href)
      setPrompt({ kind: "back" })
    }

    window.addEventListener("popstate", onPopState)
    return () => window.removeEventListener("popstate", onPopState)
  }, [active])

  /** Runs `proceed` straight away, or asks first when files would be lost. */
  const guardAction = useCallback(
    (proceed: () => void) => {
      if (active) {
        setPrompt({ kind: "action", proceed })
      } else {
        proceed()
      }
    },
    [active]
  )

  const cancel = useCallback(() => setPrompt(null), [])

  const confirm = useCallback(() => {
    const current = prompt
    setPrompt(null)
    if (!current) return

    if (current.kind === "link") {
      released.current = true
      router.push(current.href)
    } else if (current.kind === "back") {
      released.current = true
      // Two steps back: past the extra entry we added, and past this page.
      window.history.go(-2)
    } else {
      current.proceed()
    }
  }, [prompt, router])

  return { prompt, guardAction, confirm, cancel }
}