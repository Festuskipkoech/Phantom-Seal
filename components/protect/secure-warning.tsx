"use client"

import { useEffect, useState } from "react"
import { WarningCircleIcon } from "@phosphor-icons/react"

import { cryptoUnavailable } from "@/lib/secure-context"

/**
 * Explains, before anything is tried, when this page can't seal or check
 * because the browser has switched its encryption off for an insecure page.
 * Checked after the page loads, so server and browser output always match.
 */
export function SecureWarning() {
  const [blocked, setBlocked] = useState(false)

  useEffect(() => {
    setBlocked(cryptoUnavailable())
  }, [])

  if (!blocked) return null

  return (
    <div role="alert" className="notice notice-error mb-4">
      <WarningCircleIcon size={22} weight="bold" aria-hidden="true" className="mt-px flex-none" />
      <p className="text-[15px] leading-normal font-medium">
        This page isn{"’"}t on a secure connection (https), so your browser won{"’"}t allow
        sealing or checking here. Open the secure address of this site instead.
      </p>
    </div>
  )
}