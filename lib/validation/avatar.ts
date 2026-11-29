export const avatarMaxBytes = 4 * 1024 * 1024;

export const photoSourceMaxBytes = 20 * 1024 * 1024;

export const avatarTypes = ["image/jpeg", "image/png", "image/webp"] as const;

export const avatarAccept = avatarTypes.join(",");

export function isAvatarType(
  type: string,
): type is (typeof avatarTypes)[number] {
  return avatarTypes.some((allowed) => allowed === type);
}
