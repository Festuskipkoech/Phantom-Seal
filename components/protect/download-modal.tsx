"use client"

import type { SealResult } from "@/hooks/use-seal"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { DownloadPanel, type DownloadControls } from "@/components/protect/download-panel"

type DownloadModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  result: SealResult
  controls: DownloadControls
}

/**
 * Appears right after a successful seal and asks the person to download both
 * files. Closing it is always allowed: the files stay on the page.
 */
export function DownloadModal({ open, onOpenChange, result, controls }: DownloadModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92dvh] overflow-y-auto [scrollbar-width:none] sm:max-w-[560px] [&::-webkit-scrollbar]:hidden">
        <DialogHeader>
          <DialogTitle className="text-[clamp(1.35rem,3vw,1.7rem)]">
            Your document is sealed
          </DialogTitle>
          <DialogDescription>Save both files now. They do different jobs.</DialogDescription>
        </DialogHeader>

        <DownloadPanel result={result} controls={controls} />

          <div className="grid gap-2.5">
            <p className="text-center text-sm leading-normal text-ink-soft">
              Close this and your files stay on this page. You can download them any time before
              you leave.
            </p>
          </div>
      </DialogContent>
    </Dialog>
  )
}