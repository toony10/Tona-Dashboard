import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface AnimationWrapperProps {
    children: ReactNode;
    /** `fade-up` fades in while rising 20px; `fade` only fades in. */
    effect?: "fade-up" | "fade";
    className?: string;
    style?: CSSProperties;
}

/**
 * Plays a one-off entrance animation in CSS (`tw-animate-css`), so server-rendered
 * content shows (and animates) before any JavaScript runs. Give it a new `key` to replay it.
 */
export default function AnimationWrapper({
    children,
    effect = "fade-up",
    className,
    style
}: AnimationWrapperProps) {
    return (
        <div
            className={ cn(
                "animate-in fade-in duration-500 ease-out motion-reduce:animate-none",
                effect === "fade-up" && "slide-in-from-bottom-5",
                className,
            ) }
            style={ style }
        >
            { children }
        </div>
    );
}
