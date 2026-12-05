import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full text-sm font-medium leading-4 transition-[background-color,color,border-color,box-shadow] duration-150 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive active:translate-y-px motion-reduce:transition-none",
  {
    variants: {
      variant: {
        default: "bg-lime-300 text-board-surface font-semibold hover:bg-lime-200 active:bg-lime-400",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-error-700 dark:hover:bg-error-300",
        outline:
          "border border-control-border bg-card text-foreground hover:border-primary-readable hover:bg-muted active:bg-neutral-200 dark:active:bg-neutral-700",
        secondary:
          "bg-lime-300 text-board-surface hover:bg-lime-200 active:bg-lime-400",
        ghost:
          "text-secondary-text hover:bg-muted hover:text-foreground active:bg-neutral-200 dark:active:bg-neutral-700",
        link: "text-primary-readable underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 has-[>svg]:px-3",
        xs: "h-7 gap-1 px-2.5 text-xs has-[>svg]:px-2 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 px-3.5 has-[>svg]:px-3",
        lg: "h-12 px-6 has-[>svg]:px-4",
        icon: "size-10 p-0",
        "icon-xs": "size-7 p-0 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm": "size-8 p-0",
        "icon-lg": "size-12 p-0",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
