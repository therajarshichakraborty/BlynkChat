import { EyeIcon } from "@/components/icons/eye-icon";
import { HeartIcon } from "@/components/icons/heart-icon";
import { MusicIcon } from "@/components/icons/music-icon";
import { CheckList } from "./check-list";
import { SectionHeading } from "./section-heading";

const rings = [
  { initials: "LB", seen: false, from: "#d9822b", to: "#a8322d" },
  { initials: "AM", seen: false, from: "#34467a", to: "#2f6b63" },
  { initials: "RT", seen: true, from: "#55663b", to: "#2f6b63" },
  { initials: "SR", seen: true, from: "#b0563a", to: "#d9822b" },
];

function StoryPhone() {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto aspect-[9/17] w-60 overflow-hidden rounded-[34px] border-[6px] border-[#221c18] bg-linear-to-b from-[#a8322d] via-[#8a2526] to-[#5c171b] shadow-lg sm:w-64"
    >
      <span className="absolute inset-x-3 top-3 flex gap-1">
        <span className="h-0.5 flex-1 rounded-full bg-white" />
        <span className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/30">
          <span className="story-demo-progress block h-full bg-white" />
        </span>
        <span className="h-0.5 flex-1 rounded-full bg-white/30" />
      </span>
      <span className="absolute inset-x-3 top-6 flex items-center gap-2 text-white">
        <span className="grid size-7 place-items-center rounded-full bg-[#fbf4e6] text-2xs font-semibold text-[#a8322d]">
          LB
        </span>
        <span className="text-xs font-medium">Labanya</span>
        <span className="text-2xs text-white/60">12m</span>
      </span>
      <span className="absolute inset-x-6 top-1/2 -translate-y-1/2 text-center font-[Georgia,'Noto_Serif_Bengali',serif] text-2xl leading-snug text-[#fbf4e6]">
        আজ বিকেলে গঙ্গার ঘাটে, চা আর গল্প।
      </span>
      <span className="absolute inset-x-4 bottom-14 flex items-center gap-2 rounded-full bg-black/25 px-3 py-1.5 text-white backdrop-blur-sm">
        <MusicIcon size={13} />
        <span className="truncate text-2xs">
          Ami Banglay Gaan Gai · Pratul Mukhopadhyay
        </span>
      </span>
      <span className="absolute inset-x-4 bottom-4 flex items-center justify-between text-white/80">
        <span className="inline-flex items-center gap-1 text-2xs">
          <EyeIcon size={13} /> 24 views
        </span>
        <HeartIcon size={16} className="fill-white text-white" />
      </span>
    </div>
  );
}

export function StoriesSection() {
  return (
    <section
      id="stories"
      aria-labelledby="stories-title"
      className="mx-auto max-w-page scroll-mt-20 px-4 pb-20 md:px-8 md:pb-28"
    >
      <div className="grid items-center gap-12 overflow-hidden rounded-xl border border-line bg-card p-6 shadow-xs md:p-12 lg:grid-cols-[1fr_1.1fr]">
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
