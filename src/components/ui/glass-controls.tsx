import { forwardRef, type ComponentPropsWithoutRef } from "react";
import * as Tooltip from "@radix-ui/react-tooltip";
import { clsx } from "clsx";

/** Semantic icon action inspired by assistant-ui's tooltip/action-bar pattern.
 * Uses native button semantics and the project's existing Radix primitives.
 */
type IconButtonProps = ComponentPropsWithoutRef<"button"> & {
  tooltip: string;
  size?: "sm" | "md";
};
export const GlassIconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  ({ tooltip, size = "md", className, type = "button", children, ...props }, ref) => (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <button ref={ref} type={type} className={clsx("nimbus-control", className)} data-size={size} aria-label={tooltip} {...props}>{children}</button>
      </Tooltip.Trigger>
      <Tooltip.Portal><Tooltip.Content className="la-ui-tooltip" side="top" sideOffset={8} collisionPadding={12}>{tooltip}</Tooltip.Content></Tooltip.Portal>
    </Tooltip.Root>
  )
);
GlassIconButton.displayName = "GlassIconButton";
export function GlassTooltipProvider({ children }: { children: React.ReactNode }) {
  return <Tooltip.Provider delayDuration={450} skipDelayDuration={120}>{children}</Tooltip.Provider>;
}
