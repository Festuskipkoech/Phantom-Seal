import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";
import { Toaster } from "@/components/ui/sonner";
import { Analytics } from "@vercel/analytics/next";

// Headings. Variable font, so no weight list is needed.
// "opsz" lets the letterforms adapt between small and large sizes.
// If the build complains about the axis, delete the axes line.
const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
  axes: ["opsz"],
  display: "swap",
});

// Body text.
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "PhantomSeal - Know who a leaked document came from",
    template: "%s | PhantomSeal",
  },
  description:
    "Add a hidden seal to your documents. If one ever leaks, you can prove which company it was shared with. Everything happens on your device.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#004643",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${bricolage.variable} ${jakarta.variable}`}>
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
        <Toaster />
        <Analytics />
      </body>
    </html>
  );
}