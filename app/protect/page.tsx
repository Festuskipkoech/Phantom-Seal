import type { Metadata } from "next";
import { Suspense } from "react";

import { ProtectApp } from "@/components/protect/protect-app";

export const metadata: Metadata = {
  title: "Seal or check a document",
  description:
    "Add a hidden seal to a document before you send it, or check a leaked copy to see who it was sealed for. Everything happens on your device.",
};

export default function ProtectPage() {
  return (
    <main
      id="main"
      className="mx-auto w-full max-w-[760px] px-5 pb-[clamp(56px,8vw,96px)] sm:px-8"
    >
      <div className="pt-3 sm:pt-6">
        <h1 className="text-[clamp(2rem,4.6vw,3.25rem)] leading-[1.06] tracking-[-0.025em]">
          Seal or check a document
        </h1>
        <p className="mt-3.5 text-[clamp(1rem,1.5vw,1.15rem)] leading-relaxed text-ink-soft">
          Everything happens on your device. Nothing is uploaded.
        </p>
      </div>

      <div className="mt-7">
        {/* useSearchParams needs a Suspense boundary in a static export. */}
        <Suspense
          fallback={
            <div
              aria-hidden="true"
              className="h-[420px] rounded-3xl border border-line bg-surface"
            />
          }
        >
          <ProtectApp />
        </Suspense>
      </div>
    </main>
  );
}