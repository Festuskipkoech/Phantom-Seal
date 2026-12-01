import { cn } from "@/lib/utils"

type StepHeadingProps = {
  step: number
  title: string
  className?: string
}

/** A numbered step title, such as "1  Choose your document". */
export function StepHeading({ step, title, className }: StepHeadingProps) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <span
        aria-hidden="true"
        className="flex size-[34px] flex-none items-center justify-center rounded-full bg-primary font-heading text-[17px] font-bold text-canvas"
      >
        {step}
      </span>
      <h2 className="text-[clamp(1.15rem,2.2vw,1.35rem)] leading-tight tracking-[-0.01em]">
        {title}
      </h2>
    </div>
  )
}
