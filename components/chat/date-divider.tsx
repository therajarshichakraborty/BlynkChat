type DateDividerProps = {
  label: string;
};

export function DateDivider({ label }: DateDividerProps) {
  return (
    <li
      className="sticky top-3 z-10 flex justify-center py-2"
      role="separator"
      aria-label={label}
    >
      <span className="rounded-full border border-line bg-card/85 px-3 py-1 text-2xs font-semibold tracking-wide text-muted uppercase shadow-sm backdrop-blur-xl">
        {label}
      </span>
    </li>
  );
}
