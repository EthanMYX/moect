"use client"

import * as React from "react"
import * as DialogPrimitive from "@radix-ui/react-dialog"
import { cn } from "@/lib/utils"

export const Dialog = DialogPrimitive.Root
export const DialogTrigger = DialogPrimitive.Trigger
export const DialogClose = DialogPrimitive.Close

const DialogPortal = DialogPrimitive.Portal

export type DialogTriggerShape = {
  width: number
  height: number
  radius: number
}

export function useDialogTriggerShape() {
  const [triggerShape, setTriggerShape] = React.useState<DialogTriggerShape>()
  const recordTriggerShape = React.useCallback((event?: React.MouseEvent<HTMLElement>) => {
    if (!event) {
      setTriggerShape(undefined)
      return
    }
    const trigger = event.currentTarget
    const { width, height } = trigger.getBoundingClientRect()
    const shortSide = Math.min(width, height)
    const cssRadius = getComputedStyle(trigger).borderTopLeftRadius
    const radius = cssRadius.includes("infinity")
      ? shortSide / 2
      : Math.min(shortSide / 2, (Number.parseFloat(cssRadius) || 0) * (cssRadius.endsWith("%") ? shortSide / 100 : 1))
    setTriggerShape({
      width: Math.max(1, width),
      height: Math.max(1, height),
      radius,
    })
  }, [])
  return [triggerShape, recordTriggerShape] as const
}

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay> & { frosted?: boolean }
>(({ className, frosted = false, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    data-moect-window-overlay=""
    className={cn(
      "fixed inset-0 z-[100]",
      frosted ? "frosted-dialog-overlay" : "bg-black/25 dark:bg-black/50",
      className
    )}
    {...props}
  />
))
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName

type DialogContentProps = React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
  triggerShape?: DialogTriggerShape
  overlayClassName?: string
  scrollAreaClassName?: string
  fullScreen?: boolean
  frosted?: boolean
}

/** Toast 叠在 Dialog 之上且可点；点 toast 时不能当成 Dialog「点外部」关闭。 */
function isInsideQceToaster(target: EventTarget | null): boolean {
  return target instanceof Element && Boolean(target.closest("[data-qce-toaster]"))
}

export const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  DialogContentProps
>(
  (
    {
      className,
      children,
      triggerShape,
      style,
      overlayClassName,
      scrollAreaClassName,
      fullScreen = false,
      frosted = false,
      onInteractOutside,
      onPointerDownOutside,
      ...props
    },
    ref
  ) => (
    <DialogPortal>
      <DialogOverlay frosted={frosted && !fullScreen} data-dialog-trigger-shape={!fullScreen && triggerShape ? "" : undefined} className={cn(
        fullScreen
          ? "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0"
          : "moect-centered-overlay",
        overlayClassName,
      )} />
      <DialogPrimitive.Content
        ref={ref}
        data-dialog-trigger-shape={!fullScreen && triggerShape ? "" : undefined}
        style={!fullScreen && triggerShape ? {
          ...style,
          "--dialog-trigger-width": `${triggerShape.width}px`,
          "--dialog-trigger-height": `${triggerShape.height}px`,
          "--dialog-trigger-radius": `${triggerShape.radius}px`,
        } as React.CSSProperties : style}
        className={cn(
          fullScreen
            ? [
                "moect-fullscreen-dialog fixed inset-0 z-[101]",
                "w-full h-full bg-card dark:bg-card",
              ]
            : [
                "moect-centered-dialog fixed inset-0 z-[101] m-auto h-fit w-full max-w-lg rounded-xl",
              ],
          "outline-none",
          className
        )}
        onPointerDownOutside={(event) => {
          if (isInsideQceToaster(event.target)) {
            event.preventDefault()
          }
          onPointerDownOutside?.(event)
        }}
        onInteractOutside={(event) => {
          if (isInsideQceToaster(event.target)) {
            event.preventDefault()
          }
          onInteractOutside?.(event)
        }}
        {...props}
      >
        {!fullScreen && <span aria-hidden="true" className="moect-dialog-surface-frame">
          <span className={cn(
            "moect-dialog-surface",
            frosted ? "frosted-surface frosted-dialog" : "bg-card shadow-[0_8px_30px_rgba(0,0,0,0.08)]",
          )} />
        </span>}
        {scrollAreaClassName ? (
          <div className={cn("relative max-h-[inherit] overflow-y-auto rounded-[inherit]", scrollAreaClassName)}>{children}</div>
        ) : children}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
)
DialogContent.displayName = DialogPrimitive.Content.displayName

export const DialogHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("px-5 py-4 border-b border-black/[0.06] dark:border-white/[0.06]", className)} {...props} />
)

export const DialogFooter = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("px-5 py-3 border-t border-black/[0.06] dark:border-white/[0.06]", className)} {...props} />
)

export const DialogTitle = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title
    ref={ref}
    className={cn("text-[15px] font-semibold text-foreground", className)}
    {...props}
  />
))
DialogTitle.displayName = DialogPrimitive.Title.displayName

export const DialogDescription = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description
    ref={ref}
    className={cn("text-[13px] text-muted-foreground mt-1", className)}
    {...props}
  />
))
DialogDescription.displayName = DialogPrimitive.Description.displayName
