"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";

import { cn } from "@/lib/utils";

// Used for the Seal / Check switch. Large, full width on phones, and
// every target is at least 48px tall.

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      className={cn("group/tabs flex flex-col gap-6", className)}
      {...props}
    />
  );
}

function TabsList({ className, ...props }: TabsPrimitive.List.Props) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      className={cn(
        "inline-flex h-14 w-full min-w-0 items-center justify-center gap-1 rounded-control border border-tint-line bg-tint p-1 sm:w-fit",
        className,
      )}
      {...props}
    />
  );
}

// On phones the two labels share the width, so each tab may shrink (min-w-0),
// uses tighter padding, and lets the label wrap onto two lines instead of
// pushing the active tab outside the switch. From the sm breakpoint up the
// label stays on one line with more room.
function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "inline-flex h-full min-w-0 flex-1 items-center justify-center gap-1.5 rounded-[calc(var(--radius-control)-4px)] px-2.5 text-center text-[15px] leading-tight font-semibold text-ink-soft transition-colors duration-150 outline-none hover:text-primary focus-visible:ring-3 focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-50 data-active:bg-surface data-active:text-primary data-active:shadow-card sm:min-w-40 sm:gap-2 sm:px-5 sm:text-base sm:whitespace-nowrap [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("flex-1 outline-none", className)}
      {...props}
    />
  );
}

export { Tabs, TabsList, TabsTrigger, TabsContent };