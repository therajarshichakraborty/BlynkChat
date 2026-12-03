import { CraftPlayground } from "./craft-playground";
import { SectionHeading } from "./section-heading";
import { ShortcutKeys } from "./shortcut-keys";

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
        description="Colours borrowed from sindoor, river water and terracotta. Wallpapers drawn from alpana and kantha stitch. Try them right here."
      />
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        <CraftPlayground />
        <ShortcutKeys />
      </div>
    </section>
  );
}
