"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/utils/cn";

export type MenuItem = {
  label: string;
  icon?: ReactNode;
  danger?: boolean;
  onSelect: () => void;
};

type ActionMenuProps = {
  label: string;
  icon: ReactNode;
  items: MenuItem[];
  align?: "start" | "end";
  placement?: "top" | "bottom";
  buttonClassName?: string;
  className?: string;
};

const itemHeight = 36;
const menuPadding = 12;
const gap = 4;

function menuPosition(
  anchor: DOMRect,
  count: number,
  align: "start" | "end",
  placement: "top" | "bottom",
): CSSProperties {
  const height = count * itemHeight + menuPadding;
  const below = window.innerHeight - anchor.bottom;
  const above = anchor.top;
  const upward =
    placement === "top"
      ? above >= height + gap || above > below
      : below < height + gap && above > below;
  const horizontal =
    align === "end"
      ? { right: Math.max(8, window.innerWidth - anchor.right) }
      : { left: Math.max(8, anchor.left) };
  return upward
    ? { ...horizontal, bottom: window.innerHeight - anchor.top + gap }
    : { ...horizontal, top: anchor.bottom + gap };
}

export function ActionMenu({
  label,
  icon,
  items,
  align = "end",
  placement = "bottom",
  buttonClassName,
  className,
}: ActionMenuProps) {
  const [position, setPosition] = useState<CSSProperties | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const menuId = useId();
  const open = position !== null;

  function toggle() {
    if (open) {
      setPosition(null);
      return;
    }
    const anchor = buttonRef.current?.getBoundingClientRect();
    if (anchor)
      setPosition(menuPosition(anchor, items.length, align, placement));
  }

  useEffect(() => {
    if (!open) return;
    function close() {
      setPosition(null);
    }
    function handlePointer(event: PointerEvent) {
      const target = event.target as Node;
      if (rootRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      close();
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    document.addEventListener("pointerdown", handlePointer);
    document.addEventListener("keydown", handleKey);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointer);
      document.removeEventListener("keydown", handleKey);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [open]);

  return (
    <div ref={rootRef} className={cn("relative", className)}>
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={toggle}
        className={cn(
          "inline-grid size-8 place-items-center rounded-full text-muted transition-[background-color,color,scale] duration-150 hover:bg-raised hover:text-fg active:scale-90 aria-expanded:bg-raised aria-expanded:text-fg",
          buttonClassName,
        )}
      >
        {icon}
      </button>
      {position
        ? createPortal(
            <ul
              ref={menuRef}
              id={menuId}
              role="menu"
              style={position}
              className="fixed z-[70] min-w-48 animate-pop rounded-xl border border-line bg-card/95 p-1 shadow-lg backdrop-blur-xl"
            >
              {items.map((item) => (
                <li key={item.label} role="none">
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setPosition(null);
                      item.onSelect();
                    }}
                    className={cn(
                      "flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-base transition-colors duration-150 hover:bg-raised/70 focus-visible:bg-raised/70",
                      item.danger ? "text-danger-text" : "text-fg",
                    )}
                  >
                    {item.icon ? (
                      <span className="text-muted">{item.icon}</span>
                    ) : null}
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>,
            document.body,
          )
        : null}
    </div>
  );
}
