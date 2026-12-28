"use client"

import * as React from "react"
import { CheckIcon } from "lucide-react"
import { Checkbox as CheckboxPrimitive, RadioGroup as RadioGroupPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"

const chip =
  "group/chip inline-flex min-h-11 items-center gap-2 rounded-sm border-2 bg-background px-3 py-1 text-left text-15 leading-snug font-semibold hover:border-blue-ink data-[state=checked]:border-blue-ink data-[state=checked]:bg-slot data-[state=checked]:text-blue-ink"

/** Chips in a row that wraps. */
function Chips({ className, ...props }: React.ComponentProps<"div">) {
  return <div className={cn("flex flex-wrap gap-2", className)} {...props} />
}

/** A checkbox that looks like a chip: the learner can check several. */
function CheckChip({ className, children, ...props }: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root data-slot="check-chip" className={cn(chip, className)} {...props}>
      <CheckboxPrimitive.Indicator asChild>
        <CheckIcon className="size-4 shrink-0" strokeWidth={3} />
      </CheckboxPrimitive.Indicator>
      {children}
    </CheckboxPrimitive.Root>
  )
}

/** Chips of which exactly one is selected; the arrow keys move the choice. */
function RadioChips({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Root>) {
  // Radix moves the focus a moment after an arrow key goes down, and chooses the new chip only while the key is still down. After a quick press, this chooses it.
  const arrow = React.useRef<"down" | "released" | null>(null)
  return (
    <RadioGroupPrimitive.Root
      data-slot="radio-chips"
      className={cn("flex flex-wrap gap-2", className)}
      onKeyDown={(event) => (arrow.current = event.key.startsWith("Arrow") ? "down" : null)}
      onKeyUp={() => (arrow.current &&= "released")}
      onFocus={(event) => {
        if (arrow.current === "released") event.target.closest<HTMLElement>("[role=radio]")?.click()
        arrow.current = null
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) arrow.current = null
      }}
      {...props}
    />
  )
}

function RadioChip({ className, ...props }: React.ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return <RadioGroupPrimitive.Item data-slot="radio-chip" className={cn(chip, className)} {...props} />
}

/** The quieter second part of a chip, such as its Japanese. */
function ChipNote({ className, ...props }: React.ComponentProps<"span">) {
  return <span className={cn("font-medium text-muted-foreground group-data-[state=checked]/chip:text-ink-soft", className)} {...props} />
}

export { Chips, CheckChip, RadioChips, RadioChip, ChipNote }
