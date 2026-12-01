import { cn } from "@/lib/utils"

type LogoProps = {
  /** Pixel size of the square mark. */
  size?: number
  /** Show the "PhantomSeal" wordmark next to the mark. */
  showWordmark?: boolean
  className?: string
  wordmarkClassName?: string
}

/** A document with a small check seal on its corner, plus the wordmark. */
export function Logo({
  size = 34,
  showWordmark = true,
  className,
  wordmarkClassName,
}: LogoProps) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="32" height="32" rx="9" className="fill-primary" />
        <path
          d="M10 7.5h7.5l4.5 4.5v12a1 1 0 0 1-1 1H10a1 1 0 0 1-1-1v-15.5a1 1 0 0 1 1-1z"
          fill="none"
          strokeWidth="1.6"
          strokeLinejoin="round"
          className="stroke-canvas"
        />
        <circle
          cx="21"
          cy="21.5"
          r="4.4"
          strokeWidth="1.6"
          className="fill-primary stroke-canvas"
        />
        <path
          d="M19.1 21.6l1.3 1.3 2.4-2.6"
          fill="none"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="stroke-canvas"
        />
      </svg>
      {showWordmark && (
        <span
          className={cn(
            "font-heading text-[22px] leading-none font-bold tracking-tight text-ink",
            wordmarkClassName
          )}
        >
          PhantomSeal
        </span>
      )}
    </span>
  )
}