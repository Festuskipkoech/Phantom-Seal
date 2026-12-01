import Link from "next/link"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"
import { Logo } from "@/components/site/logo"

// Copy and links live here so they are easy to change.
const NAV_LINK = { label: "How it works", href: "/#how" }
// Points at the choice cards for now. Switch to "/protect" once that page exists.
const CTA = { label: "Get started", href: "/#choose" }

export function SiteHeader() {
  return (
    <>
      {/* Lets keyboard users jump past the header. Only visible on focus. */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-control focus:bg-primary focus:px-4 focus:py-3 focus:font-semibold focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <header>
        <div className="page flex items-center justify-between gap-4 py-4 sm:py-5">
          <Link
            href="/"
            aria-label="PhantomSeal home"
            className="-ml-1 rounded-control p-1"
          >
            <Logo />
          </Link>

          <nav aria-label="Main" className="flex items-center gap-1.5">
            {/* Hidden on very small screens to keep the button comfortable. */}
            <Link
              href={NAV_LINK.href}
              className="hidden min-h-11 items-center rounded-control px-3.5 text-[15px] font-semibold text-ink-soft transition-colors duration-150 hover:text-primary min-[560px]:inline-flex"
            >
              {NAV_LINK.label}
            </Link>
            <Link
              href={CTA.href}
              className={cn(
                buttonVariants({ variant: "default" }),
                "h-11 px-5 text-[15px] font-bold"
              )}
            >
              {CTA.label}
            </Link>
          </nav>
        </div>
      </header>
    </>
  )
}