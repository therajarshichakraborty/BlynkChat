import type { Tone } from "@/types/tone";

const toneGradients: Record<Tone, string> = {
  blue: "bg-linear-to-br from-[#7c9cf5] to-[#4a68d6]",
  sky: "bg-linear-to-br from-[#7fc0ec] to-[#4a8fc4]",
  indigo: "bg-linear-to-br from-[#9187f0] to-[#5f55cf]",
  violet: "bg-linear-to-br from-[#ac8cf0] to-[#7c5ccc]",
  purple: "bg-linear-to-br from-[#c28ae0] to-[#9157b8]",
  pink: "bg-linear-to-br from-[#ee93b6] to-[#c95f8a]",
  orange: "bg-linear-to-br from-[#f3a77f] to-[#d4714a]",
  amber: "bg-linear-to-br from-[#efc073] to-[#c98f3a]",
  teal: "bg-linear-to-br from-[#6fcbbf] to-[#36988d]",
  emerald: "bg-linear-to-br from-[#76d3a0] to-[#3b9f69]",
  cyan: "bg-linear-to-br from-[#6ccfe0] to-[#3699ad]",
  slate: "bg-linear-to-br from-[#a1a7b3] to-[#6b7280]",
};

export function toneGradient(tone: Tone) {
  return toneGradients[tone];
}
