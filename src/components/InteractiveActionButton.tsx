import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Info, Target, TrendingUp } from "lucide-react";
import type { Lang } from "../types";

export interface InteractiveActionButtonProps {
  purpose: string;
  benefit: string;
  lang: Lang;
  children: ReactNode;
  className?: string;
  wrapperClassName?: string;
  fullWidth?: boolean;
  hideMobileInfo?: boolean;
  align?: "left" | "center" | "right";
  tooltipPosition?: "top" | "bottom";
  href?: string;
  target?: string;
  rel?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  onClick?: (e: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
  onKeyDown?: (e: KeyboardEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
  id?: string;
  role?: string;
  tabIndex?: number;
  ariaLabel?: string;
  ariaExpanded?: boolean;
  ariaControls?: string;
  ariaSelected?: boolean;
  ariaPressed?: boolean;
  ariaDisabled?: boolean;
}

export function InteractiveActionButton({
  purpose,
  benefit,
  lang,
  children,
  className = "",
  wrapperClassName = "",
  fullWidth = false,
  hideMobileInfo = false,
  align = "center",
  tooltipPosition = "top",
  href,
  target,
  rel,
  type = "button",
  disabled = false,
  onClick,
  onKeyDown,
  id,
  role,
  tabIndex,
  ariaLabel,
  ariaExpanded,
  ariaControls,
  ariaSelected,
  ariaPressed,
  ariaDisabled,
}: InteractiveActionButtonProps) {
  const [hoverOpen, setHoverOpen] = useState(false);
  const [pinnedMobile, setPinnedMobile] = useState(false);
  const [shiftX, setShiftX] = useState(0);
  const wrapperRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const visible = hoverOpen || pinnedMobile;

  useLayoutEffect(() => {
    if (!visible) {
      setShiftX(0);
      return;
    }
    const el = tooltipRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pad = 12;
    let delta = 0;
    if (rect.right > window.innerWidth - pad) {
      delta = window.innerWidth - pad - rect.right;
    } else if (rect.left < pad) {
      delta = pad - rect.left;
    }
    if (delta !== 0) {
      setShiftX(delta);
    }
  }, [visible]);

  useEffect(() => {
    if (!pinnedMobile) return;
    const handleOutside = (e: Event) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setPinnedMobile(false);
        setHoverOpen(false);
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [pinnedMobile]);

  const horizontalClass =
    align === "left"
      ? "left-0"
      : align === "right"
        ? "right-0"
        : "left-1/2 -translate-x-1/2";

  const verticalClass =
    tooltipPosition === "bottom" ? "top-full mt-2.5" : "bottom-full mb-2.5";

  const handlePointerEnter = (e: PointerEvent<HTMLButtonElement | HTMLAnchorElement>) => {
    if (e.pointerType === "mouse" || !e.pointerType) {
      setHoverOpen(true);
    }
  };

  const handlePointerLeave = (e: PointerEvent<HTMLButtonElement | HTMLAnchorElement>) => {
    if (e.pointerType === "mouse" || !e.pointerType) {
      setHoverOpen(false);
    }
  };

  const handleMouseLeave = () => {
    setHoverOpen(false);
  };

  const handleMainClick = (e: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
    setHoverOpen(false);
    setPinnedMobile(false);
    onClick?.(e);
  };

  const interactiveProps = {
    id,
    role,
    tabIndex,
    "aria-label": ariaLabel,
    "aria-expanded": ariaExpanded,
    "aria-controls": ariaControls,
    "aria-selected": ariaSelected,
    "aria-pressed": ariaPressed,
    "aria-disabled": ariaDisabled,
    onPointerEnter: handlePointerEnter,
    onPointerLeave: handlePointerLeave,
    onMouseLeave: handleMouseLeave,
    onClick: handleMainClick,
    onKeyDown,
    className: `${fullWidth ? "w-full " : ""}${className}`,
  };

  return (
    <span
      ref={wrapperRef}
      className={`relative ${fullWidth ? "flex w-full" : "inline-flex"} items-center gap-1 ${wrapperClassName}`}
    >
      {href !== undefined ? (
        <a href={href || undefined} target={target} rel={rel} {...interactiveProps}>
          {children}
        </a>
      ) : (
        <button type={type} disabled={disabled} {...interactiveProps}>
          {children}
        </button>
      )}

      {!hideMobileInfo && (
        <button
          type="button"
          tabIndex={-1}
          aria-label={lang === "hi" ? "Button ka business benefit dekhein" : "View action purpose and benefit"}
          onClick={(e) => {
            e.stopPropagation();
            setPinnedMobile((prev) => !prev);
          }}
          className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors md:hidden ${
            pinnedMobile
              ? "border-[#E11D48] bg-[#E11D48] text-white"
              : "border-zinc-700 bg-[#181A20] text-zinc-300 hover:border-[#E11D48] hover:text-white"
          }`}
        >
          <Info className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
        </button>
      )}

      <AnimatePresence>
        {visible && (
          <motion.div
            ref={tooltipRef}
            role="tooltip"
            initial={{ opacity: 0, y: tooltipPosition === "bottom" ? -6 : 6, scale: 0.96, x: shiftX }}
            animate={{ opacity: 1, y: 0, scale: 1, x: shiftX }}
            exit={{ opacity: 0, y: tooltipPosition === "bottom" ? -4 : 4, scale: 0.96, x: shiftX }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={`pointer-events-none absolute ${verticalClass} ${horizontalClass} z-50 w-72 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-zinc-700 bg-[#111217] p-3.5 text-left text-white shadow-[0_24px_60px_rgba(0,0,0,0.85)]`}
          >
            <div className="flex items-start gap-2.5 text-xs leading-relaxed text-zinc-100">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-lg bg-[#E11D48] text-white">
                <Target className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
              </span>
              <p>
                <span className="font-bold text-[#FB7185]">Purpose:</span>{" "}
                <span>{purpose}</span>
              </p>
            </div>
            <div className="mt-2 flex items-start gap-2.5 text-xs leading-relaxed text-zinc-300">
              <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-lg bg-[#F59E0B] text-[#070709]">
                <TrendingUp className="h-3.5 w-3.5" strokeWidth={2.3} aria-hidden="true" />
              </span>
              <p>
                <span className="font-bold text-[#F59E0B]">Business Benefit:</span>{" "}
                <span>{benefit}</span>
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </span>
  );
}
