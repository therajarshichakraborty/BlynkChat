import type { Tone } from "@/types/tone";

const toneGradients: Record<Tone, string> = {
  blue: "bg-linear-to-br from-[#c98a6b] to-[#9a5a3d]",
  sky: "bg-linear-to-br from-[#d6b08a] to-[#a97d55]",
  indigo: "bg-linear-to-br from-[#9c7f9e] to-[#6d516f]",
  violet: "bg-linear-to-br from-[#a98aa0] to-[#775a6f]",
  purple: "bg-linear-to-br from-[#a77484] to-[#7a4a5a]",
  pink: "bg-linear-to-br from-[#d49a92] to-[#a8645c]",
  orange: "bg-linear-to-br from-[#d98d62] to-[#ad5f38]",
  amber: "bg-linear-to-br from-[#dcae68] to-[#a87a35]",
  teal: "bg-linear-to-br from-[#b59a80] to-[#85694f]",
  emerald: "bg-linear-to-br from-[#b4a084] to-[#857258]",
  cyan: "bg-linear-to-br from-[#c4927c] to-[#93604b]",
  slate: "bg-linear-to-br from-[#9b928b] to-[#6b625c]",
};

export function toneGradient(tone: Tone) {
  return toneGradients[tone];
}
