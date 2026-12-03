import { readAppearance } from "./appearance";

type Note = { frequency: number; at: number; length: number };

let context: AudioContext | null = null;

function audio() {
  if (typeof window === "undefined" || !("AudioContext" in window)) return null;
  context ??= new AudioContext();
  if (context.state === "suspended") void context.resume();
  return context;
}

function play(notes: Note[], volume: number) {
  if (!readAppearance().sounds) return;
  const ctx = audio();
  if (!ctx) return;
  const start = ctx.currentTime;
  for (const note of notes) {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = note.frequency;
    gain.gain.setValueAtTime(0.0001, start + note.at);
    gain.gain.exponentialRampToValueAtTime(volume, start + note.at + 0.012);
    gain.gain.exponentialRampToValueAtTime(
      0.0001,
      start + note.at + note.length,
    );
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(start + note.at);
    oscillator.stop(start + note.at + note.length + 0.02);
  }
}

export function playSendSound() {
  play(
    [
      { frequency: 660, at: 0, length: 0.09 },
      { frequency: 990, at: 0.06, length: 0.12 },
    ],
    0.05,
  );
}

export function playReceiveSound() {
  play(
    [
      { frequency: 880, at: 0, length: 0.14 },
      { frequency: 660, at: 0.1, length: 0.2 },
    ],
    0.06,
  );
}
