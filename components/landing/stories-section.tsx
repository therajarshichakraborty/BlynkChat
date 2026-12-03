import { CheckList } from "./check-list";
import { SectionHeading } from "./section-heading";
import { StoryPhone } from "./story-phone";

const rings = [
  { initials: "LB", seen: false, from: "#d9822b", to: "#a8322d" },
  { initials: "AM", seen: false, from: "#34467a", to: "#2f6b63" },
  { initials: "RT", seen: true, from: "#55663b", to: "#2f6b63" },
  { initials: "SR", seen: true, from: "#b0563a", to: "#d9822b" },
];

export function StoriesSection() {
  return (
    <section
      id="stories"
      aria-labelledby="stories-title"
      className="mx-auto max-w-page scroll-mt-20 px-4 pb-20 md:px-8 md:pb-28"
    >
      <div
        data-spotlight=""
        className="grid items-center gap-12 overflow-hidden rounded-xl border border-line bg-card p-6 shadow-xs md:p-12 lg:grid-cols-[1fr_1.1fr]"
      >
        <div className="flex flex-col gap-8">
          <SectionHeading
            id="stories-title"
            eyebrow="Updates"
            title={
              <>
                Stories with a
                <br className="max-sm:hidden" /> soundtrack.
              </>
            }
            description="Share a line, a photo or a mood for 24 hours. Set it to Rabindrasangeet, a Satyajit Ray score or your favourite Bangla band, and choose exactly which part plays."
          />
          <div className="flex gap-3">
            {rings.map((ring) => (
              <span
                key={ring.initials}
                aria-hidden="true"
                className="grid size-13 place-items-center rounded-full p-[2.5px]"
                style={{
                  background: ring.seen
                    ? "var(--line-strong)"
                    : `conic-gradient(${ring.from}, ${ring.to}, ${ring.from})`,
                }}
              >
                <span className="grid size-full place-items-center rounded-full border-2 border-card bg-surface text-xs font-semibold">
                  {ring.initials}
                </span>
              </span>
            ))}
          </div>
          <CheckList
            items={[
              "Text or photo stories that quietly disappear after a day",
              "See who viewed and liked, and reply straight into a chat",
              "A private archive keeps every story you posted",
            ]}
          />
        </div>
        <div className="reveal relative">
          <span
            aria-hidden="true"
            className="absolute inset-0 -z-0 m-auto size-72 rounded-full bg-[radial-gradient(circle,rgb(217_130_43/0.18),transparent_70%)]"
          />
          <StoryPhone />
        </div>
      </div>
    </section>
  );
}
