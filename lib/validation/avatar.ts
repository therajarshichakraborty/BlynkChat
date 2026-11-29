export const avatarMaxBytes = 4 * 1024 * 1024;

export const photoSourceMaxBytes = 20 * 1024 * 1024;

export const avatarTypes = ["image/jpeg", "image/png", "image/webp"] as const;

export const avatarAccept = avatarTypes.join(",");

export function photoSourceError(file: File) {
  if (!isAvatarType(file.type)) return "Use a JPG, PNG or WebP image.";
  if (file.size > photoSourceMaxBytes) return "Choose an image under 20 MB.";
  return null;
}

export function isAvatarType(
  type: string,
): type is (typeof avatarTypes)[number] {
  return avatarTypes.some((allowed) => allowed === type);
}
