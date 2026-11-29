"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { XIcon } from "@/components/icons/x-icon";
import { cn } from "@/lib/utils/cn";
import { IconButton } from "./icon-button";

type DialogProps = {
  labelledBy: string;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  dismissible?: boolean;
};

export function Dialog({
  labelledBy,
  onClose,
  children,
  className,
  dismissible = true,
}: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={labelledBy}
      onCancel={(event) => {
        event.preventDefault();
        if (dismissible) onClose();
      }}
      onClick={(event) => {
        if (dismissible && event.target === event.currentTarget) onClose();
      }}
      className={cn(
        "m-auto max-h-[calc(100dvh-32px)] w-[calc(100%-32px)] max-w-md animate-sheet text-left overflow-hidden rounded-[20px] border border-line bg-card p-0 text-fg shadow-lg backdrop:animate-fade-in backdrop:bg-overlay backdrop:backdrop-blur-sm",
        className,
      )}
    >
      <div className="flex h-full max-h-[calc(100dvh-32px)] flex-col">
        {children}
      </div>
    </dialog>
  );
}

type DialogHeaderProps = {
  id: string;
  title: string;
  description?: string;
  onClose: () => void;
  closeDisabled?: boolean;
};

export function DialogHeader({
  id,
  title,
  description,
  onClose,
  closeDisabled = false,
}: DialogHeaderProps) {
  return (
    <header className="flex items-start gap-3 px-6 pt-5 pb-4">
      <div className="min-w-0 flex-1 pt-1">
        <h2 id={id} className="text-lg font-semibold tracking-tight">
          {title}
        </h2>
        {description ? (
          <p className="mt-0.5 text-sm text-muted">{description}</p>
        ) : null}
      </div>
      <IconButton
        label="Close"
        onClick={onClose}
        disabled={closeDisabled}
        className="-mr-2"
      >
        <XIcon size={18} />
      </IconButton>
    </header>
  );
}

type DialogFooterProps = {
  children: ReactNode;
  className?: string;
};

export function DialogFooter({ children, className }: DialogFooterProps) {
  return (
    <footer
      className={cn(
        "flex items-center gap-2 border-t border-line bg-surface/60 px-6 py-4",
        className,
      )}
    >
      {children}
    </footer>
  );
}
