"use server";

import { revalidatePath } from "next/cache";
import { runAction } from "@/lib/server/action";
import { conversationIdSchema } from "@/lib/validation/messages";
import {
  addMembers as addMembersService,
  createGroup as createGroupService,
  leaveGroup as leaveGroupService,
  removeMember as removeMemberService,
  setMemberRole,
  transferOwnership as transferOwnershipService,
} from "@/lib/server/services/groups";
import { updateGroupDetails } from "@/lib/server/services/group-details";
import {
  createGroupSchema,
  groupDetailsSchema,
  memberSchema,
  membersSchema,
  roleSchema,
  type CreateGroupValues,
  type GroupDetailsValues,
} from "@/lib/validation/groups";

function refreshChats() {
  revalidatePath("/chats", "layout");
}

export async function createGroup(input: CreateGroupValues) {
  return runAction(createGroupSchema, input, async (userId, data) => {
    const group = await createGroupService(userId, {
      name: data.name,
      description: data.description,
      memberIds: data.memberIds,
    });
    refreshChats();
    return group;
  });
}

export async function addMembers(input: {
  conversationId: string;
  userIds: string[];
}) {
  return runAction(membersSchema, input, async (userId, data) => {
    const result = await addMembersService(
      userId,
      data.conversationId,
      data.userIds,
    );
    refreshChats();
    return result;
  });
}

export async function removeMember(input: {
  conversationId: string;
  userId: string;
}) {
  return runAction(memberSchema, input, async (userId, data) => {
    await removeMemberService(userId, data.conversationId, data.userId);
    refreshChats();
    return null;
  });
}

export async function changeRole(input: {
  conversationId: string;
  userId: string;
  role: "ADMIN" | "MEMBER";
}) {
  return runAction(roleSchema, input, async (userId, data) => {
    await setMemberRole(userId, data.conversationId, data.userId, data.role);
    refreshChats();
    return null;
  });
}

export async function transferOwnership(input: {
  conversationId: string;
  userId: string;
}) {
  return runAction(memberSchema, input, async (userId, data) => {
    await transferOwnershipService(userId, data.conversationId, data.userId);
    refreshChats();
    return null;
  });
}

export async function leaveGroup(input: { conversationId: string }) {
  return runAction(conversationIdSchema, input, async (userId, data) => {
    await leaveGroupService(userId, data.conversationId);
    refreshChats();
    return null;
  });
}

export async function saveGroupDetails(input: GroupDetailsValues) {
  return runAction(groupDetailsSchema, input, async (userId, data) => {
    const result = await updateGroupDetails(userId, data.conversationId, {
      name: data.name,
      description: data.description,
    });
    refreshChats();
    return result;
  });
}
