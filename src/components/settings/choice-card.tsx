"use client"

import type { ReactNode } from "react"
import { Check } from "lucide-react"

import { cn } from "@/lib/utils"

interface ChoiceCardProps {
  active: boolean
  onSelect: () => void
  /** A picture of the option (theme miniature, logo…). Decorative. */
  preview: ReactNode
  label: string
  body: string
  /** Shown as a chip when this option is the one saved now. */
  currentLabel?: string
}

/**
 * One option of a settings radio group drawn as a card: preview on top,
 * label + description + check below. The parent owns the `role="radiogroup"`
 * and the selection; used by the Theme and Logo settings.
 */
export function ChoiceCard({ active, onSelect, preview, label, body, currentLabel }: ChoiceCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onSelect}
      className={cn(
        "group flex flex-col gap-3 rounded-2xl border-2 p-2 text-left transition-[border-color,box-shadow] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        active ? "border-primary shadow-[var(--shadow-raised-sm)]" : "border-border hover:border-ring"
      )}
    >
      {preview}
      <span className="flex items-start justify-between gap-3 px-2 pb-1">
        <span>
          <span className="block text-body font-bold">{label}</span>
          <span className="block text-small text-muted-foreground">{body}</span>
        </span>
        <span
          aria-hidden
          className={cn(
            "mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
            active ? "border-primary bg-primary text-primary-foreground" : "border-input"
          )}
        >
          {active && <Check className="size-3.5" />}
        </span>
      </span>
      {currentLabel && (
        <span className="mx-2 mb-1 self-start rounded-full bg-muted px-2.5 py-0.5 text-small text-muted-foreground">
          {currentLabel}
        </span>
      )}
    </button>
  )
}
