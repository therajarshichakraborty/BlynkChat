import Link from "next/link";
import type { Route } from "next";
import { BlockContactButton } from "@/components/block/block-contact-button";
import { Avatar } from "@/components/ui/avatar";
import type {
  ConversationDetails,
  ConversationView,
} from "@/types/conversation";

type ProfilePanelProps = {
  conversation: ConversationView;
  details: ConversationDetails;
};

export function ProfilePanel({ conversation, details }: ProfilePanelProps) {
  const { peer } = conversation;
  const subtitle = peer
    ? [peer.title, peer.location].filter(Boolean).join(" · ") ||
      `@${peer.username}`
    : `${conversation.memberCount} members`;
  const about = peer ? peer.bio : conversation.description;

  return (
    <div className="flex flex-col">
      <section className="flex flex-col items-center bg-linear-to-b from-surface to-transparent px-6 pt-10 pb-6 text-center">
        <Avatar
          initials={conversation.initials}
          tone={conversation.tone}
          image={conversation.image}
          size="2xl"
        />
        <h2 className="mt-4 text-xl font-semibold tracking-tight">
          {conversation.title}
        </h2>
        {subtitle ? (
          <p className="mt-0.5 text-sm text-muted">{subtitle}</p>
        ) : null}
        {about ? <p className="mt-3 text-base">{about}</p> : null}
      </section>
      {details.commonGroups.length > 0 ? (
        <section
          aria-labelledby="groups-heading"
          className="border-t border-line px-6 py-6"
        >
          <h3 id="groups-heading" className="text-md font-semibold">
            {details.commonGroups.length}{" "}
            {details.commonGroups.length === 1 ? "group" : "groups"} in common
          </h3>
          <ul className="mt-3 flex flex-col gap-1">
            {details.commonGroups.map((group) => (
              <li key={group.id}>
                <Link
                  href={group.href as Route}
                  className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-2 transition-colors duration-200 hover:bg-raised/60"
                >
                  <Avatar
                    initials={group.initials}
                    tone={group.tone}
                    image={group.image}
                    size="md"
                    shape="square"
                  />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate text-base font-medium">
                      {group.title}
                    </span>
                    <span className="text-xs text-muted">
                      {group.memberCount} members
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {peer ? (
        <BlockContactButton
          person={{ id: peer.id, name: peer.name }}
          blockedByMe={conversation.blocked === "by-me"}
        />
      ) : null}
    </div>
  );
}
