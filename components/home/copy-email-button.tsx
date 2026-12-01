"use client"

import { useState } from "react"
import { toast } from "sonner"
import { CheckIcon, CopyIcon } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type CopyEmailButtonProps = {
  address: string
  className?: string
}

/** Copies the email address, for people whose device has no email app set up. */
export function CopyEmailButton({ address, className }: CopyEmailButtonProps) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(address)
      setCopied(true)
      toast.success("Email address copied")
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      // Clipboard access can be blocked. The address is shown on the page, so
      // the person can still select and copy it by hand.
      toast.info("Please select the address and copy it by hand.")
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={copy}
      className={cn("h-[52px] rounded-[14px] px-6 font-bold text-ink", className)}
    >
      {copied ? (
        <CheckIcon size={20} weight="bold" />
      ) : (
        <CopyIcon size={20} weight="bold" />
      )}
      {copied ? "Copied" : "Copy address"}
    </Button>
  )
}