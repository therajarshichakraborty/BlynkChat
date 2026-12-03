import type { Metadata } from "next";
import { StoriesWelcome } from "@/components/story/stories-welcome";

export const metadata: Metadata = {
  title: "Stories",
  description: "Text stories with music from the people you chat with.",
};

export default function StoriesPage() {
  return <StoriesWelcome />;
}
