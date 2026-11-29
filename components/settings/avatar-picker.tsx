"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { CameraIcon } from "@/components/icons/camera-icon";
import { Button } from "@/components/ui/button";
import { PhotoCropper } from "@/components/ui/photo-cropper";
import { Spinner } from "@/components/ui/spinner";
import { useToast } from "@/components/ui/toast";
import { cn } from "@/lib/utils/cn";
import { toneGradient } from "@/lib/utils/tone";
import {
  avatarAccept,
  isAvatarType,
  photoSourceMaxBytes,
} from "@/lib/validation/avatar";
import type { Tone } from "@/types/tone";

type AvatarPickerProps = {
  name: string;
  username: string;
  initials: string;
  tone: Tone;
  image: string | null;
};

type AvatarResponse =
  | { ok: true; data: { image: string | null } }
  | { ok: false; error: { message: string } };

async function sendAvatar(
  method: "POST" | "DELETE",
  body?: FormData,
): Promise<AvatarResponse> {
  try {
    const response = await fetch("/api/avatar", { method, body });
    return (await response.json()) as AvatarResponse;
  } catch {
    return {
      ok: false,
      error: { message: "Check your connection and try again." },
    };
  }
}

export function AvatarPicker({
  name,
  username,
  initials,
  tone,
  image,
}: AvatarPickerProps) {
  const router = useRouter();
  const { show } = useToast();
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [cropping, setCropping] = useState<File | null>(null);
  const [pending, startTransition] = useTransition();
  const shown = preview ?? image;

  useEffect(
    () => () => (preview ? URL.revokeObjectURL(preview) : undefined),
    [preview],
  );

  function pick(file: File) {
    if (!isAvatarType(file.type)) {
      show("Use a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > photoSourceMaxBytes) {
      show("Choose an image under 20 MB.");
      return;
    }
    setCropping(file);
  }

  function upload(file: File) {
    setCropping(null);
    setPreview(URL.createObjectURL(file));
    const form = new FormData();
    form.set("file", file);
    startTransition(async () => {
      const result = await sendAvatar("POST", form);
      if (!result.ok) {
        setPreview(null);
        show(result.error.message);
        return;
      }
      show("Profile photo updated", "success");
      router.refresh();
    });
  }

  function remove() {
    startTransition(async () => {
      const result = await sendAvatar("DELETE");
      if (!result.ok) {
        show(result.error.message);
        return;
      }
      setPreview(null);
      show("Profile photo removed", "success");
      router.refresh();
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-5 border-b border-line py-5">
      <input
        ref={input}
        type="file"
        accept={avatarAccept}
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) pick(file);
          event.target.value = "";
        }}
      />
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={pending}
        aria-label="Change profile photo"
        className="group/avatar relative size-20 shrink-0 overflow-hidden rounded-full shadow-md ring-4 ring-card transition-transform duration-300 ease-spring hover:scale-[1.03] active:scale-[0.97]"
      >
        {shown ? (
          <Image
            src={shown}
            alt=""
            fill
            sizes="80px"
            unoptimized
            className="object-cover"
          />
        ) : (
          <span
            className={cn(
              "inline-grid size-full place-items-center text-2xl font-semibold text-white",
              toneGradient(tone),
            )}
          >
            {initials}
          </span>
        )}
        <span
          className={cn(
            "absolute inset-0 grid place-items-center bg-black/45 text-white backdrop-blur-[2px] transition-opacity duration-200",
            pending
              ? "opacity-100"
              : "opacity-0 group-hover/avatar:opacity-100 group-focus-visible/avatar:opacity-100",
          )}
        >
          {pending ? <Spinner /> : <CameraIcon size={22} />}
        </span>
      </button>
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="truncate text-lg font-semibold tracking-tight">{name}</p>
        <p className="truncate text-sm text-muted">@{username}</p>
        <p className="mt-1 text-xs text-faint">
          JPG, PNG or WebP. You can crop it before saving.
        </p>
      </div>
      <div className="flex gap-2">
        <Button
          size="sm"
          variant="outline"
          onClick={() => input.current?.click()}
          disabled={pending}
        >
          <CameraIcon size={15} />
          {shown ? "Change" : "Upload"}
        </Button>
        {shown ? (
          <Button
            size="sm"
            variant="ghost"
            onClick={remove}
            disabled={pending}
            className="text-muted"
          >
            Remove
          </Button>
        ) : null}
      </div>
      {cropping ? (
        <PhotoCropper
          file={cropping}
          title="Profile photo"
          onCancel={() => setCropping(null)}
          onConfirm={upload}
        />
      ) : null}
    </div>
  );
}
