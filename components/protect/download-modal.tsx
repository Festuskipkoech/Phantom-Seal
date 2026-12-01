"use client"

import type { SealResult } from "@/hooks/use-seal"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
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
 * Phones (below sm): a full-screen sheet that feels like its own page.
 * Larger screens: the usual centered dialog.
 *
 * Nothing navigates. The seal state, the proof file and the leave guard
 * all stay exactly where they were.
 */
const popupClass = cn(
  // Everywhere: scroll inside, hide the scrollbar.
  "overflow-y-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",

  // sm and up: the centered dialog.
  "sm:max-h-[92dvh] sm:max-w-[560px]",

  // Below sm: cover the whole screen.
  "max-sm:top-0 max-sm:left-0 max-sm:h-dvh max-sm:max-h-none max-sm:w-full max-sm:max-w-none",
  "max-sm:translate-x-0 max-sm:translate-y-0 max-sm:content-start",
  "max-sm:rounded-none max-sm:border-0",

  // Below sm: comfortable padding that respects the notch and home bar.
  "max-sm:px-5 max-sm:pt-[max(1.25rem,env(safe-area-inset-top))] max-sm:pb-[max(2rem,env(safe-area-inset-bottom))]",

  // Below sm: slide up like a page instead of zooming like a dialog.
  "max-sm:data-open:zoom-in-100 max-sm:data-open:slide-in-from-bottom-10",
  "max-sm:data-closed:zoom-out-100 max-sm:data-closed:slide-out-to-bottom-10"
)

/**
 * Appears right after a successful seal and asks the person to download both
 * files. Closing it is always allowed: the files stay on the page.
 */
export function DownloadModal({ open, onOpenChange, result, controls }: DownloadModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={popupClass}>
        <DialogHeader>
          <DialogTitle className="text-[clamp(1.35rem,3vw,1.7rem)]">
            Your document is sealed
          </DialogTitle>
          <DialogDescription>Save both files now. They do different jobs.</DialogDescription>
        </DialogHeader>

        <DownloadPanel result={result} controls={controls} />

        <div className="grid gap-3">
          <p className="text-center text-sm leading-normal text-ink-soft">
            Close this and your files stay on this page. You can download them any time before
            you leave.
          </p>

          {/* Phones only: the corner X is a long reach on a full-screen sheet. */}
          <DialogClose
            render={
              <Button
                type="button"
                variant="outline"
                className="h-[50px] w-full rounded-[14px] font-bold text-ink sm:hidden"
              />
            }
          >
            Close
          </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  )
}