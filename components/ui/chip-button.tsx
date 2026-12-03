import type { ReactNode } from "react";
import { chipClasses, chipCountClasses } from "./chip-styles";

type ChipButtonProps = {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  count?: number;
};

export function ChipButton({
  active,
  onClick,
  children,
  count,
}: ChipButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={chipClasses(active)}
    >
      {children}
      {count ? <span className={chipCountClasses(active)}>{count}</span> : null}
    </button>
  );
}
