"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";
import {
  CheckCircleIcon,
  InfoIcon,
  WarningIcon,
  XCircleIcon,
  SpinnerIcon,
} from "@phosphor-icons/react";

// Light mode only, so there is no theme provider. Toasts are for quiet
// confirmations. Errors are shown inline next to the thing that failed.
const Toaster = ({ ...props }: ToasterProps) => {
  return (
    <Sonner
      theme="light"
      position="top-right"
      className="toaster group"
      icons={{
        success: (
          <CheckCircleIcon size={20} weight="fill" className="text-primary" />
        ),
        info: <InfoIcon size={20} weight="fill" className="text-primary" />,
        warning: (
          <WarningIcon size={20} weight="fill" className="text-danger" />
        ),
        error: <XCircleIcon size={20} weight="fill" className="text-danger" />,
        loading: (
          <SpinnerIcon size={20} className="animate-spin text-primary" />
        ),
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
          fontFamily:
            "var(--font-jakarta), ui-sans-serif, system-ui, sans-serif",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast shadow-pop",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
