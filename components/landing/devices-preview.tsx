import { CheckCheckIcon } from "@/components/icons/check-check-icon";
import { cn } from "@/lib/utils/cn";

function MiniThread({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex h-full flex-col">
      <span className="flex items-center gap-1.5 border-b border-line px-2 py-1.5">
        <span className="size-3.5 shrink-0 rounded-full bg-linear-to-br from-[#d9822b] to-[#a8322d]" />
        <span className="h-1.5 w-10 rounded-full bg-fg/70" />
        <span className="ml-auto size-1.5 rounded-full bg-success" />
      </span>
      <span className="flex flex-1 flex-col justify-end gap-1.5 p-2">
        <span className="h-3.5 w-3/4 rounded-md rounded-bl-xs bg-fg/12" />
        {compact ? null : (
          <span className="h-3.5 w-1/2 rounded-md rounded-bl-xs bg-fg/12" />
        )}
        <span className="flex items-center gap-1 self-end">
          <span className="h-3.5 w-14 rounded-md rounded-br-xs bg-accent-solid" />
          <CheckCheckIcon size={10} className="sync-tick text-read" />
        </span>
      </span>
    </span>
  );
}

function Screen({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "relative block overflow-hidden border border-line-strong bg-card shadow-md ring-4 ring-surface",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function DevicesPreview() {
  return (
    <div aria-hidden="true" className="relative flex flex-col gap-5">
      <span className="absolute inset-x-8 top-0 bottom-10 -z-0 rounded-full bg-[radial-gradient(ellipse_at_center,var(--accent-soft),transparent_70%)]" />
      <div className="relative flex items-end justify-center gap-3 pt-4 sm:gap-6">
        <span className="pointer-events-none absolute inset-x-[12%] top-[46%] h-px bg-[repeating-linear-gradient(90deg,var(--muted)_0_5px,transparent_5px_11px)]">
          <span className="sync-pulse absolute -top-[3px] size-[7px] rounded-full bg-accent-solid shadow-[0_0_0_4px_var(--accent-soft)]" />
        </span>
        <span className="flex flex-col items-center">
          <Screen className="h-24 w-36 rounded-t-lg sm:h-32 sm:w-52">
            <span className="flex h-full">
              <span className="flex w-1/3 flex-col gap-1.5 border-r border-line bg-surface p-1.5">
                {[0, 1, 2].map((row) => (
                  <span key={row} className="flex items-center gap-1">
                    <span className="size-2.5 shrink-0 rounded-full bg-fg/12" />
                    <span className="h-1 flex-1 rounded-full bg-fg/12" />
                    {row === 0 ? (
                      <span className="sync-badge size-2 rounded-full bg-accent-solid" />
                    ) : null}
                  </span>
                ))}
              </span>
              <span className="flex-1">
                <MiniThread />
              </span>
            </span>
          </Screen>
          <span className="h-2 w-42 rounded-b-xl bg-linear-to-b from-line-strong to-line sm:w-60" />
        </span>
        <Screen className="h-24 w-17 rounded-xl sm:h-32 sm:w-24">
          <MiniThread />
        </Screen>
        <Screen className="h-19 w-10 rounded-[10px] sm:h-26 sm:w-13">
          <MiniThread compact />
        </Screen>
      </div>
      <ul className="flex flex-wrap justify-center gap-2 text-xs text-muted">
        {["Unread counts", "Read receipts", "Profile and theme"].map(
          (label) => (
            <li
              key={label}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1"
            >
              <span className="size-1.5 rounded-full bg-success" />
              {label}
            </li>
          ),
        )}
      </ul>
    </div>
  );
}
