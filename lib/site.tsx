// Site-wide details, kept in one place so they only ever change here.

export const SITE = {
  name: "PhantomSeal",
  email: "koechfestus003@gmail.com",
  emailSubject: "Question about PhantomSeal",
  // Add the link to the public code (for example your GitHub page).
  // The footer shows a "View the source code" link only when this is filled in.
  repoUrl: "",
  licenseName: "MIT license",
} as const

/** A mailto link that opens the person's email app with the subject filled in. */
export function mailtoHref() {
  return `mailto:${SITE.email}?subject=${encodeURIComponent(SITE.emailSubject)}`
}