import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex min-h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden whitespace-nowrap rounded-sm border px-1.5 py-0.5 text-xs font-medium leading-4 transition-colors duration-150 [&>svg]:size-3 [&>svg]:pointer-events-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-invalid:border-destructive motion-reduce:transition-none",
  {
    variants: {
      variant: {
        default: "border-card bg-pitch-700 text-mint [a&]:hover:bg-pitch-600 dark:border-neutral-850",
        secondary:
          "border-transparent bg-lime-300 text-board-surface [a&]:hover:bg-lime-200",
        destructive:
          "border-transparent bg-error-100 text-error-900 [a&]:hover:bg-error-200 dark:bg-error-900 dark:text-error-100 dark:[a&]:hover:bg-error-800",
        outline:
          "border-control-border bg-card text-foreground [a&]:hover:bg-muted",
        ghost: "border-transparent text-secondary-text [a&]:hover:bg-muted [a&]:hover:text-foreground",
        link: "text-primary-readable underline-offset-4 [a&]:hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function Badge({
  className,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge, badgeVariants }
