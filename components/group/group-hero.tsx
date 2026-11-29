"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PencilIcon } from "@/components/icons/pencil-icon";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils/cn";
import type { ConversationView } from "@/types/conversation";
import { EditGroupDialog } from "./edit-group-dialog";

type GroupHeroProps = {
  conversation: ConversationView;
};

export function GroupHero({ conversation }: GroupHeroProps) {
  const router = useRouter();
  const { show } = useToast();
  const [editing, setEditing] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const admin = conversation.myRole !== "member";
  const long = conversation.description.length > 140;
  const count = conversation.memberCount;

  return (
    <section className="flex flex-col items-center px-6 pt-10 pb-6 text-center">
      <Avatar
        initials={conversation.initials}
        tone={conversation.tone}
        image={conversation.image}
        size="2xl"
        className="shadow-md"
      />
      <h2 className="mt-4 text-xl font-semibold tracking-tight text-balance">
        {conversation.title}
      </h2>
      <p className="mt-0.5 text-sm text-muted">
        Group · {count.toLocaleString("en-US")}{" "}
        {count === 1 ? "member" : "members"}
      </p>
      {conversation.description ? (
        <div className="mt-4 w-full rounded-xl bg-surface px-4 py-3 text-left">
          <p
            className={cn(
              "text-base break-words whitespace-pre-wrap",
              long && !expanded && "line-clamp-3",
            )}
          >
            {conversation.description}
          </p>
          {long ? (
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              className="mt-1 text-sm font-medium text-muted hover:text-fg"
            >
              {expanded ? "Show less" : "Read more"}
            </button>
          ) : null}
        </div>
      ) : admin ? (
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="mt-4 w-full rounded-xl border border-dashed border-line-strong px-4 py-3 text-sm text-muted transition-colors duration-200 hover:border-fg/30 hover:text-fg"
        >
          Add a group description
        </button>
      ) : null}
      {admin ? (
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={() => setEditing(true)}
        >
          <PencilIcon size={14} />
          Edit group
        </Button>
      ) : null}
      {editing ? (
        <EditGroupDialog
          conversationId={conversation.id}
          name={conversation.title}
          description={conversation.description}
          image={conversation.image}
          onClose={() => setEditing(false)}
          onSaved={() => {
            setEditing(false);
            show("Group updated", "success");
            router.refresh();
          }}
        />
      ) : null}
    </section>
  );
}
