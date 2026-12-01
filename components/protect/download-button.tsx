import { CheckIcon, DownloadSimpleIcon } from "@phosphor-icons/react/dist/ssr"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

type DownloadButtonProps = {
  /** True once this file has been downloaded. */
  downloaded: boolean
  label: string
  onClick: () => void
  /** The look before it has been downloaded. Afterwards it is always the quiet outline. */
  emphasis?: "primary" | "quiet"
  className?: string
}

/** A full-width download button that confirms once the file has been downloaded. */
export function DownloadButton({
  downloaded,
  label,
  onClick,
  emphasis = "quiet",
  className,
}: DownloadButtonProps) {
  const Icon = downloaded ? CheckIcon : DownloadSimpleIcon

  return (
    <Button
      type="button"
      onClick={onClick}
      variant={downloaded || emphasis === "quiet" ? "outline" : "default"}
      className={cn(
        "h-[54px] w-full gap-2.5 rounded-[14px] px-5 font-bold",
        (downloaded || emphasis === "quiet") && "text-ink",
        downloaded && "text-primary",
        className
      )}
    >
      <Icon size={20} weight="bold" aria-hidden="true" />
      {downloaded ? "Downloaded. Download again" : label}
    </Button>
  )
}