export type RoadmapGroup = "calls" | "social";

export type RoadmapFeature = {
  slug: string;
  group: RoadmapGroup;
  title: string;
  short: string;
  summary: string;
  details: [string, string, string];
};

export const roadmap: RoadmapFeature[] = [
  {
    slug: "video",
    group: "calls",
    title: "Video calls",
    short: "Face to face, one tap away",
    summary:
      "Start a video call from any chat or group, with crisp picture that adapts to your connection.",
    details: [
      "One-to-one and group calls from the chat header",
      "Background blur and a camera preview before you join",
      "Picture in picture so you can keep chatting",
    ],
  },
  {
    slug: "audio",
    group: "calls",
    title: "Voice calls",
    short: "Talk instead of type",
    summary:
      "Clear, low latency voice calls for the moments a message is not enough.",
    details: [
      "Call anyone you can message",
      "Noise suppression for busy rooms",
      "Switch to video without hanging up",
    ],
  },
  {
    slug: "voice-notes",
    group: "calls",
    title: "Voice notes",
    short: "Say it in your own voice",
    summary:
      "Record a quick voice message, preview it, and send it with a waveform everyone can scrub.",
    details: [
      "Hold to record, slide to cancel",
      "Playback at 1x, 1.5x and 2x",
      "Keeps playing while you switch chats",
    ],
  },
  {
    slug: "media",
    group: "calls",
    title: "Photos and files",
    short: "Share what you are looking at",
    summary:
      "Send photos, documents and files right inside the conversation, with previews that load fast.",
    details: [
      "Drag and drop on desktop",
      "Inline previews for images and PDFs",
      "Only members of a chat can open its files",
    ],
  },
  {
    slug: "reactions",
    group: "social",
    title: "Reactions",
    short: "Reply without replying",
    summary:
      "React to any message with an emoji and see who reacted at a glance.",
    details: [
      "Double click or long press to react",
      "Grouped counts under each message",
      "Updates live for everyone in the chat",
    ],
  },
  {
    slug: "polls",
    group: "social",
    title: "Polls",
    short: "Decide together, quickly",
    summary:
      "Ask the group a question and watch the votes come in as people answer.",
    details: [
      "Single or multiple choice",
      "Live results as votes arrive",
      "See who voted for what",
    ],
  },
  {
    slug: "threads",
    group: "social",
    title: "Threads",
    short: "Side conversations that stay tidy",
    summary:
      "Reply in a thread to keep a busy group readable while a topic plays out.",
    details: [
      "Open a thread from any message",
      "Thread summaries in the main chat",
      "Follow only the threads you care about",
    ],
  },
  {
    slug: "stories",
    group: "social",
    title: "Stories",
    short: "Moments that disappear in a day",
    summary:
      "Share a photo or a line of text with your contacts that fades away after 24 hours.",
    details: [
      "Text and photo stories",
      "See who viewed yours",
      "Rings show what you have not seen yet",
    ],
  },
  {
    slug: "channels",
    group: "social",
    title: "Channels",
    short: "Broadcast to people who follow you",
    summary:
      "One to many updates for creators, teams and organizations, separate from your chats.",
    details: [
      "Follow without joining a group",
      "Admins post, followers read",
      "Quiet by default, no noisy replies",
    ],
  },
  {
    slug: "communities",
    group: "social",
    title: "Communities",
    short: "Many groups under one roof",
    summary:
      "Bring related groups together with a shared space, rooms for every topic and an announcements feed.",
    details: [
      "Text rooms organized by topic",
      "An admin only announcements room",
      "Explore and join public communities",
    ],
  },
  {
    slug: "voice-rooms",
    group: "calls",
    title: "Voice rooms",
    short: "Drop in, hang out, drop out",
    summary:
      "Always on voice rooms where people come and go, with speakers and listeners.",
    details: [
      "Join without ringing anyone",
      "Raise a hand to speak",
      "Moderators keep the room on track",
    ],
  },
  {
    slug: "screen-share",
    group: "calls",
    title: "Screen sharing",
    short: "Show, do not describe",
    summary:
      "Share your whole screen or a single window during a call to walk people through anything.",
    details: [
      "Share a tab, a window or a screen",
      "Smooth motion for demos and videos",
      "Pause sharing with one click",
    ],
  },
];

export function roadmapByGroup(group: RoadmapGroup) {
  return roadmap.filter((feature) => feature.group === group);
}

export function findRoadmapFeature(slug: string) {
  return roadmap.find((feature) => feature.slug === slug);
}
