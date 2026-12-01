import { cn } from "@/lib/utils"

type SectionHeadingProps = {
  /** Small label above the title. Optional. */
  eyebrow?: string
  title: string
  /** Id placed on the title so the section can reference it with aria-labelledby. */
  titleId: string
  className?: string
}

/** The eyebrow + title pair used at the top of every homepage section. */
export function SectionHeading({
  eyebrow,
  title,
  titleId,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn(className)}>
      {eyebrow && (
        <p className="mb-3 text-[13px] font-bold tracking-widest text-primary uppercase">
          {eyebrow}
        </p>
      )}
      <h2
        id={titleId}
        className="max-w-[16em] text-[clamp(1.9rem,3.8vw,2.85rem)] leading-[1.08]"
      >
        {title}
      </h2>
    </div>
  )
}