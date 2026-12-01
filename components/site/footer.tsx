import Link from "next/link";

import {
  EnvelopeSimpleIcon,
  LinkedinLogoIcon,
  XLogoIcon,
} from "@phosphor-icons/react/dist/ssr";

import { Logo } from "@/components/site/logo";
import { SITE, mailtoHref } from "@/lib/site";
// Wording. Switch the two action links to "/protect" and
// "/protect?mode=check" once that page exists.
const FOOTER = {
  blurb: `Free, private and open source. Released under the ${SITE.licenseName}.`,
  selfHost: "Technical user? You can self-host PhantomSeal.",
};

const LINKS = [
  { label: "How it works", href: "/#how" },
  { label: "Protect a document", href: "/#choose" },
  { label: "Check a document", href: "/#choose" },
  { label: "Contact", href: "/#contact" },
  { label: "Privacy and terms", href: "/privacy" },
];
const SOCIALS = [
  {
    label: "Festus on X (opens in a new tab)",
    href: "https://x.com/tech_festus",
    icon: XLogoIcon,
    external: true,
  },
  {
    label: "Festus on LinkedIn (opens in a new tab)",
    href: "https://www.linkedin.com/in/dev-festus-koech/",
    icon: LinkedinLogoIcon,
    external: true,
  },
  {
    label: "Send an email",
    href: mailtoHref(),
    icon: EnvelopeSimpleIcon,
    external: false,
  },
];

const socialClass =
  "inline-flex size-11 items-center justify-center rounded-control border border-night/90 text-canvas transition-colors duration-150 hover:border-mint hover:text-mint";
const linkClass =
  "inline-flex min-h-11 items-center py-1 text-[15px] font-semibold text-canvas transition-colors duration-150 hover:text-mint";

export function SiteFooter() {
  return (
    <footer className="bg-night text-mist">
      <div className="page pt-12 pb-9 sm:pt-[60px] lg:pt-[72px]">
        <div className="flex flex-col gap-9 sm:flex-row sm:justify-between sm:gap-12">
          <div className="max-w-[420px]">
            <Link
              href="/"
              aria-label="PhantomSeal home"
              className="-ml-1 inline-flex rounded-control p-1"
            >
              <Logo wordmarkClassName="text-canvas" />
            </Link>
            <p className="mt-4 text-[15px] leading-relaxed">{FOOTER.blurb}</p>
            <ul className="mt-5 flex gap-2.5">
              {SOCIALS.map(({ label, href, icon: Icon, external }) => (
                <li key={label}>
                  <a
                    href={href}
                    aria-label={label}
                    className={socialClass}
                    {...(external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                  >
                    <Icon size={20} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Footer" className="flex flex-col">
            {LINKS.map((link) => (
              <Link key={link.label} href={link.href} className={linkClass}>
                {link.label}
              </Link>
            ))}
            {SITE.repoUrl && (
              <a
                href={SITE.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={linkClass}
              >
                View the source code
              </a>
            )}
          </nav>
        </div>

        <div className="mt-10 border-t border-white/15 pt-6">
          <p className="text-[13px] leading-normal text-mist/70">
            {FOOTER.selfHost}
          </p>
        </div>
      </div>
    </footer>
  );
}
