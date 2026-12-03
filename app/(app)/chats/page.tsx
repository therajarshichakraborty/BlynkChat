import type { Metadata } from "next";
import { ChatsWelcome } from "@/components/chat/chats-welcome";
import { getProfile } from "@/lib/data/users";
import { requireUser } from "@/lib/server/session";
import { firstName } from "@/lib/utils/messages";

export const metadata: Metadata = {
  title: "Chats",
  description: "Your conversations and groups.",
};

export default async function ChatsPage() {
  const user = await requireUser();
  const me = await getProfile(user.id);

  return (
    <main
      id="main"
      className="relative isolate grid flex-1 place-items-center overflow-hidden before:absolute before:inset-0 before:-z-10 before:bg-[radial-gradient(ellipse_60%_50%_at_50%_42%,var(--hero-fade),transparent_70%)] after:absolute after:inset-0 after:-z-10 after:bg-[radial-gradient(var(--line-strong)_1px,transparent_1px)] after:[mask-image:radial-gradient(ellipse_55%_45%_at_50%_45%,black,transparent)] after:bg-size-[22px_22px]"
    >
      <ChatsWelcome firstName={firstName(me.name)} />
    </main>
  );
}
