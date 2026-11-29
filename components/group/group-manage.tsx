"use client";

import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ActionMenu, type MenuItem } from "@/components/chat/action-menu";
import { LogOutIcon } from "@/components/icons/log-out-icon";
import { MessageCircleIcon } from "@/components/icons/message-circle-icon";
import { MoreHorizontalIcon } from "@/components/icons/more-horizontal-icon";
import { ShieldIcon } from "@/components/icons/shield-icon";
import { TrashIcon } from "@/components/icons/trash-icon";
import { UserPlusIcon } from "@/components/icons/user-plus-icon";
import { Avatar } from "@/components/ui/avatar";
import { Tag } from "@/components/ui/tag";
import { useToast } from "@/components/ui/toast";
import { startDirectChat } from "@/lib/actions/chats";
import {
  changeRole,
  leaveGroup,
  removeMember,
  transferOwnership,
} from "@/lib/actions/groups";
import type { ActionResult } from "@/types/action";
import type { MemberRoleView, MemberView } from "@/types/conversation";
import { AddMembersDialog } from "./add-members-dialog";

type GroupManageProps = {
  conversationId: string;
  meId: string;
  myRole: MemberRoleView;
  members: MemberView[];
  memberCount: number;
};

export function GroupManage({
  conversationId,
  meId,
  myRole,
  members,
  memberCount,
}: GroupManageProps) {
  const router = useRouter();
  const { show } = useToast();
  const [adding, setAdding] = useState(false);
  const [pending, startTransition] = useTransition();
  const admin = myRole !== "member";
  const owner = myRole === "owner";

  function run<T>(
    action: () => Promise<ActionResult<T>>,
    success: string,
    after?: (data: T) => void,
  ) {
    startTransition(async () => {
      const result = await action();
      if (!result.ok) {
        show(result.error.message);
        return;
      }
      if (success) show(success, "success");
      after?.(result.data);
      router.refresh();
    });
  }

  function itemsFor(member: MemberView): MenuItem[] {
    const items: MenuItem[] = [];
    const target = member.person;
    if (target.id === meId) return items;
    items.push({
      label: `Message ${target.name.split(" ")[0]}`,
      icon: <MessageCircleIcon size={16} />,
      onSelect: () =>
        run(
          () => startDirectChat({ userId: target.id }),
          "",
          (data) => router.push(`/chats/${data.id}` as Route),
        ),
    });
    if (!admin || member.role === "owner") return items;
    if (member.role === "member") {
      items.push({
        label: "Make group admin",
        icon: <ShieldIcon size={16} />,
        onSelect: () =>
          run(
            () =>
              changeRole({ conversationId, userId: target.id, role: "ADMIN" }),
            "Admin added",
          ),
      });
    } else if (owner) {
      items.push({
        label: "Dismiss as admin",
        icon: <ShieldIcon size={16} />,
        onSelect: () =>
          run(
            () =>
              changeRole({ conversationId, userId: target.id, role: "MEMBER" }),
            "Admin dismissed",
          ),
      });
    }
    if (owner) {
      items.push({
        label: "Make group owner",
        icon: <ShieldIcon size={16} />,
        onSelect: () =>
          run(
            () => transferOwnership({ conversationId, userId: target.id }),
            "Ownership transferred",
          ),
      });
    }
    if (member.role === "member" || owner) {
      items.push({
        label: "Remove from group",
        icon: <TrashIcon size={16} />,
        danger: true,
        onSelect: () =>
          run(
            () => removeMember({ conversationId, userId: target.id }),
            "Member removed",
          ),
      });
    }
    return items;
  }

  return (
    <>
      <section
        aria-labelledby="members-heading"
        className="border-t border-line px-4 py-5"
      >
        <h3
          id="members-heading"
          className="px-2 text-sm font-medium text-muted"
        >
          {memberCount.toLocaleString("en-US")}{" "}
          {memberCount === 1 ? "member" : "members"}
        </h3>
        <ul className="mt-2 flex flex-col">
          {admin ? (
            <li>
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors duration-150 hover:bg-raised/70"
              >
                <span className="inline-grid size-9 place-items-center rounded-full bg-fg text-bg">
                  <UserPlusIcon size={16} />
                </span>
                <span className="text-base font-medium">Add members</span>
              </button>
            </li>
          ) : null}
          {members.map((member) => {
            const items = itemsFor(member);
            return (
              <li
                key={member.person.id}
                className="flex items-center gap-3 rounded-xl px-2 py-2"
              >
                <Avatar
                  initials={member.person.initials}
                  tone={member.person.tone}
                  image={member.person.image}
                  size="md"
                  online={member.online}
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-base font-medium">
                    {member.person.id === meId ? "You" : member.person.name}
                  </span>
                  <span className="truncate text-xs text-muted">
                    @{member.person.username}
                  </span>
                </span>
                {member.role !== "member" ? (
                  <Tag variant="neutral">
                    {member.role === "owner" ? "Owner" : "Admin"}
                  </Tag>
                ) : null}
                {items.length > 0 ? (
                  <ActionMenu
                    label={`Options for ${member.person.name}`}
                    icon={<MoreHorizontalIcon size={18} />}
                    items={items}
                  />
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>
      <section className="border-t border-line px-4 py-4">
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            run(
              () => leaveGroup({ conversationId }),
              "You left the group",
              () => router.replace("/chats"),
            )
          }
          className="flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left text-base font-medium text-danger-text transition-colors duration-150 hover:bg-danger/8 disabled:opacity-50"
        >
          <span className="inline-grid size-9 place-items-center">
            <LogOutIcon size={18} />
          </span>
          Leave group
        </button>
      </section>
      {adding ? (
        <AddMembersDialog
          conversationId={conversationId}
          existingIds={members.map((member) => member.person.id)}
          onClose={() => setAdding(false)}
          onAdded={(count) => {
            setAdding(false);
            show(
              count === 1 ? "Member added" : `${count} members added`,
              "success",
            );
            router.refresh();
          }}
        />
      ) : null}
    </>
  );
}
