"use client"

import { useState } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { FileLockIcon, FileMagnifyingGlassIcon } from "@phosphor-icons/react"

import { cn } from "@/lib/utils"
import { useCheck } from "@/hooks/use-check"
import { useLeaveGuard } from "@/hooks/use-leave-guard"
import { useSeal } from "@/hooks/use-seal"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { CheckFlow } from "@/components/protect/check-flow"
import type { DownloadControls } from "@/components/protect/download-panel"
import { DownloadModal } from "@/components/protect/download-modal"
import { LeaveDialog } from "@/components/protect/leave-dialog"
import { SealFlow } from "@/components/protect/seal-flow"

type Mode = "seal" | "check"

// The mode lives in the address (/protect or /protect?mode=check), so links
// from the homepage can open straight onto the right side.
function parseMode(value: string | null): Mode {
  return value === "check" ? "check" : "seal"
}

const HEADERS = {
  seal: {
    title: "Seal a document",
    text: "Add a mark nobody can see, before you send it.",
    icon: FileLockIcon,
  },
  check: {
    title: "Check a document",
    text: "Find out who a leaked copy was sealed for.",
    icon: FileMagnifyingGlassIcon,
  },
} as const

function ModeHeader({ mode }: { mode: Mode }) {
  const { title, text, icon: Icon } = HEADERS[mode]
  const dark = mode === "check"

  return (
    <div
      className={cn(
        "flex items-center gap-3.5 px-5 py-5 sm:px-9",
        dark ? "bg-night" : "border-b border-tint-line bg-tint"
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "flex size-[46px] flex-none items-center justify-center rounded-[13px]",
          dark
            ? "bg-white/10 text-mint"
            : "border border-white bg-white text-primary"
        )}
      >
        <Icon size={24} />
      </span>
      <div className="min-w-0">
        <p
          className={cn(
            "font-heading text-[clamp(1.25rem,2.4vw,1.5rem)] leading-[1.15] font-bold tracking-[-0.01em]",
            dark ? "text-canvas" : "text-ink"
          )}
        >
          {title}
        </p>
        <p
          className={cn(
            "mt-0.5 text-[15px] leading-snug",
            dark ? "text-mist" : "text-ink-soft"
          )}
        >
          {text}
        </p>
      </div>
    </div>
  )
}

export function ProtectApp() {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const mode = parseMode(searchParams.get("mode"))

  // Everything the person has entered lives here, so switching between
  // Seal and Check keeps it, and a seal in progress is never lost.
  const [sealFile, setSealFile] = useState<File | null>(null)
  const [company, setCompany] = useState("")
  const sealing = useSeal()
  const [checkFile, setCheckFile] = useState<File | null>(null)
  const [proofFiles, setProofFiles] = useState<File[]>([])
  const checking = useCheck()

  // Until both files are saved, leaving the page could lose the proof file for good.
  const sealed = sealing.state.status === "done"
  // Leaving is only safe once the person has said they have both files.
  const unsafeToLeave = sealed && !sealing.confirmed
  const guard = useLeaveGuard(unsafeToLeave)

  const downloads: DownloadControls = {
    saved: sealing.saved,
    requested: sealing.requested,
    confirmed: sealing.confirmed,
    onDownloadBoth: sealing.downloadBoth,
    onDownloadProof: sealing.downloadProof,
    onDownloadDocument: sealing.downloadDocument,
    onConfirm: sealing.confirmBoth,
  }

  function sealAnother() {
    guard.guardAction(() => {
      setSealFile(null)
      setCompany("")
      sealing.reset()
    })
  }

  function changeMode(next: Mode) {
    router.replace(next === "check" ? `${pathname}?mode=check` : pathname, {
      scroll: false,
    })
  }

  return (
    <Tabs value={mode} onValueChange={(value) => changeMode(parseMode(String(value)))}>
      <TabsList aria-label="What would you like to do?" className="w-full">
        <TabsTrigger value="seal">
          <FileLockIcon aria-hidden="true" />
          Seal a document
        </TabsTrigger>
        <TabsTrigger value="check">
          <FileMagnifyingGlassIcon aria-hidden="true" />
          Check a document
        </TabsTrigger>
      </TabsList>

      <div className="card overflow-hidden rounded-3xl shadow-md">
        <ModeHeader mode={mode} />

        <TabsContent value="seal" className="p-5 sm:p-9">
          <SealFlow
            file={sealFile}
            onFileChange={setSealFile}
            company={company}
            onCompanyChange={setCompany}
            state={sealing.state}
            downloads={downloads}
            onSeal={sealing.seal}
            onReset={sealing.reset}
            onSealAnother={sealAnother}
          />
        </TabsContent>

        <TabsContent value="check" className="p-5 sm:p-9">
          <CheckFlow
            file={checkFile}
            onFileChange={setCheckFile}
            proofFiles={proofFiles}
            onProofFilesChange={setProofFiles}
            state={checking.state}
            onCheck={checking.check}
            onReset={checking.reset}
          />
        </TabsContent>
      </div>

      {sealing.state.status === "done" && (
        <DownloadModal
          open={sealing.modalOpen}
          onOpenChange={(open) => !open && sealing.closeModal()}
          result={sealing.state.result}
          controls={downloads}
        />
      )}

      <LeaveDialog prompt={guard.prompt} onStay={guard.cancel} onLeave={guard.confirm} />
    </Tabs>
  )
}