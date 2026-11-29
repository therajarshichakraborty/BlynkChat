"use server";

import { revalidatePath } from "next/cache";
import { runAction } from "@/lib/server/action";
import { updateProfile } from "@/lib/server/services/users";
import { profileSchema, type ProfileValues } from "@/lib/validation/profile";

export async function saveProfile(input: ProfileValues) {
  return runAction(profileSchema, input, async (userId, data) => {
    const profile = await updateProfile(userId, data);
    revalidatePath("/", "layout");
    return profile;
  });
}
