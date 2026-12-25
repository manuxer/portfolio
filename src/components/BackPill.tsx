import { Link } from "react-router";
import { ChevronLeft } from "lucide-react";
import { useSpecular } from "@/hooks/useSpecular";
import { cn } from "@/lib/cn";

/** Glass "‹ Back to projects" pill that floats over hero media. */
export function BackPill({ className }: { className?: string }) {
  const onPointerMove = useSpecular<HTMLAnchorElement>();
  return (
    <Link
      to="/projects"
      viewTransition
      onPointerMove={onPointerMove}
      className={cn(
        "btn btn-sm glass glass-rim specular group text-fg [--glass-bg:var(--glass-bg-strong)]",
        // The picture behind can be any color, so the focus ring is blue with a white edge.
        "focus-visible:outline-white focus-visible:[--glass-shadow:0_0_0_3px_var(--focus)]",
        className,
      )}
    >
      <ChevronLeft size={17} strokeWidth={2.2} className="nudge-left -ml-1" />
      Back to projects
    </Link>
  );
}
