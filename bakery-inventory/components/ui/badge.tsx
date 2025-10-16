"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive"
}

export const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(function Badge(
  { className, variant = "default", ...props },
  ref,
) {
  const styles =
    variant === "destructive"
      ? "bg-destructive text-destructive-foreground"
      : variant === "secondary"
        ? "bg-secondary text-secondary-foreground"
        : "bg-primary text-primary-foreground"
  return (
    <div
      ref={ref}
      className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-xs", styles, className)}
      {...props}
    />
  )
})
