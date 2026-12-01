"use client"

import type { LeavePrompt } from "@/hooks/use-leave-guard"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

type LeaveDialogProps = {
  prompt: LeavePrompt | null
  onStay: () => void
  onLeave: () => void
}

/** Asks before the person does something that would lose their proof file. */
export function LeaveDialog({ prompt, onStay, onLeave }: LeaveDialogProps) {
  const isAction = prompt?.kind === "action"

  return (
    <Dialog open={prompt !== null} onOpenChange={(open) => !open && onStay()}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="text-[clamp(1.3rem,3vw,1.6rem)]">
            You may be missing a file
          </DialogTitle>
          <DialogDescription>
            Make sure you have saved both your proof file and your sealed document. The proof file
            can{"\u2019"}t be recovered if it{"\u2019"}s lost. {isAction ? "Start over" : "Leave"} anyway?
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3">
          <Button
            type="button"
            onClick={onStay}
            className="h-[52px] w-full rounded-[14px] font-bold"
          >
            Stay and check my files
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={onLeave}
            className="h-[50px] w-full rounded-[14px] font-bold text-ink"
          >
            {isAction ? "Start over without it" : "Leave without it"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}