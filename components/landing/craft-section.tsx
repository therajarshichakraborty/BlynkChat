import { cn } from "@/lib/utils/cn";
import { SectionHeading } from "./section-heading";

const accents = [
  { name: "Classic", colour: "#209af4" },
  { name: "Sindoor", colour: "#a8322d" },
  { name: "Neel", colour: "#34467a" },
  { name: "Ganga", colour: "#2f6b63" },
  { name: "Terracotta", colour: "#b0563a" },
  { name: "Shaal", colour: "#55663b" },
  { name: "Ink", colour: "#221c18" },
];

const wallpapers = [
  { name: "Kagoj", className: "wallpaper-kagoj" },
  { name: "Alpana", className: "wallpaper-alpana" },
  { name: "Kantha", className: "wallpaper-kantha" },
  { name: "Jamdani", className: "wallpaper-jamdani" },
];

const shortcuts = [
  { keys: ["Ctrl", "K"], label: "Jump anywhere" },
  { keys: ["/"], label: "Search chats" },
  { keys: ["Alt", "1"], label: "Switch tabs" },
];

function Tile({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "reveal flex flex-col gap-5 rounded-xl border border-line bg-card p-6 shadow-xs",
        className,
      )}
    >
      <h3 className="text-base font-semibold">{title}</h3>
      {children}
    </div>
  );
}

export function CraftSection() {
  return (
    <section
      id="craft"
      aria-labelledby="craft-title"
      className="mx-auto max-w-page scroll-mt-20 px-4 pb-20 md:px-8 md:pb-28"
    >
      <SectionHeading
        id="craft-title"
        eyebrow="Make it yours"
        align="center"
        title="Feels like home, down to the paper"
        description="Colours borrowed from sindoor, river water and terracotta. Wallpapers drawn from alpana and kantha stitch. Small details that make a chat app feel like yours."
      />
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        <Tile title="Seven accent colours">
          <ul aria-label="Accent colours" className="flex flex-wrap gap-2.5">
            {accents.map((accent) => (
              <li
                key={accent.name}
                title={accent.name}
                className="size-9 rounded-full border-2 border-card shadow-[0_0_0_1px_var(--line-strong)] transition-transform duration-300 ease-spring hover:-translate-y-0.5"
                style={{ background: accent.colour }}
              />
            ))}
          </ul>
          <span className="mt-auto self-end rounded-lg rounded-br-xs bg-accent-solid px-3.5 py-2 text-sm text-on-accent">
            Shubho sokal ☀️
          </span>
        </Tile>
        <Tile title="Hand-drawn wallpapers">
          <ul className="grid grid-cols-4 gap-2">
            {wallpapers.map((wallpaper) => (
              <li key={wallpaper.name} className="flex flex-col gap-1.5">
                <span
                  aria-hidden="true"
                  className={cn(
                    "aspect-[3/4] rounded-md border border-line",
                    wallpaper.className,
                  )}
                />
                <span className="text-center text-2xs text-muted">
                  {wallpaper.name}
                </span>
              </li>
            ))}
          </ul>
        </Tile>
        <Tile title="Fast under your fingers">
          <ul className="flex flex-col gap-2.5">
            {shortcuts.map((shortcut) => (
              <li
                key={shortcut.label}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-muted">{shortcut.label}</span>
                <span className="flex gap-1">
                  {shortcut.keys.map((key) => (
                    <kbd
                      key={key}
                      className="min-w-7 rounded-md border border-line border-b-2 bg-surface px-1.5 py-0.5 text-center text-xs font-medium"
                    >
                      {key}
                    </kbd>
                  ))}
                </span>
              </li>
            ))}
          </ul>
        </Tile>
      </div>
    </section>
  );
}
