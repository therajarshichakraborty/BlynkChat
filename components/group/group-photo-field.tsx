"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { CameraIcon } from "@/components/icons/camera-icon";
import { PhotoBadge } from "@/components/ui/photo-badge";
import { PhotoCropper } from "@/components/ui/photo-cropper";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils/cn";
import {
  avatarAccept,
  isAvatarType,
  photoSourceMaxBytes,
} from "@/lib/validation/avatar";

type GroupPhotoFieldProps = {
  image: string | null;
  pending?: boolean;
  disabled?: boolean;
  size?: "md" | "lg";
  onPick: (file: File) => void;
  onError: (message: string) => void;
};

export function GroupPhotoField({
  image,
  pending = false,
  disabled = false,
  size = "lg",
  onPick,
  onError,
}: GroupPhotoFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const [cropping, setCropping] = useState<File | null>(null);
  const pixels = size === "lg" ? 96 : 80;

  function choose(file: File) {
    if (!isAvatarType(file.type)) {
      onError("Use a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > photoSourceMaxBytes) {
      onError("Choose an image under 20 MB.");
      return;
    }
    setCropping(file);
  }

  return (
    <>
      <input
        ref={input}
        type="file"
        accept={avatarAccept}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) choose(file);
          event.target.value = "";
        }}
      />
      <span className="group/photo relative inline-flex shrink-0">
        <button
          type="button"
          onClick={() => input.current?.click()}
          disabled={disabled || pending}
          aria-label={image ? "Change group photo" : "Add group photo"}
          style={{ width: pixels, height: pixels }}
          className={cn(
            "relative shrink-0 overflow-hidden rounded-full transition-[scale,box-shadow] duration-300 ease-spring hover:scale-[1.03] active:scale-[0.97] disabled:pointer-events-none",
            image
              ? "shadow-md ring-1 ring-line"
              : "border border-line bg-[radial-gradient(circle_at_30%_25%,var(--card),var(--raised))] text-muted shadow-xs hover:text-fg",
          )}
        >
          {image ? (
            <Image
              src={image}
              alt=""
              fill
              sizes={`${pixels}px`}
              unoptimized
              className="object-cover"
            />
          ) : (
            <span className="flex size-full items-center justify-center">
              <CameraIcon size={size === "lg" ? 26 : 22} />
            </span>
          )}
          {image || pending ? (
            <span
              className={cn(
                "absolute inset-0 grid place-items-center bg-black/45 text-white transition-opacity duration-200",
                pending
                  ? "opacity-100"
                  : "opacity-0 group-hover/photo:opacity-100 group-has-focus-visible/photo:opacity-100",
              )}
            >
              {pending ? <Spinner /> : <CameraIcon size={20} />}
            </span>
          ) : null}
        </button>
        <PhotoBadge empty={!image} />
      </span>
      {cropping ? (
        <PhotoCropper
          file={cropping}
          title="Group photo"
          onCancel={() => setCropping(null)}
          onConfirm={(file) => {
            setCropping(null);
            onPick(file);
          }}
        />
      ) : null}
    </>
  );
}
