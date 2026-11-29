"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { cn } from "@/lib/utils/cn";
import { Button } from "./button";
import { Dialog, DialogFooter, DialogHeader } from "./dialog";

type PhotoCropperProps = {
  file: File;
  shape?: "circle" | "rounded";
  title?: string;
  onCancel: () => void;
  onConfirm: (file: File) => void;
};

type Size = { width: number; height: number };
type Point = { x: number; y: number };

const frame = 280;
const output = 512;
const maxZoom = 4;

function clampOffset(offset: Point, natural: Size, zoom: number): Point {
  const scale = Math.max(frame / natural.width, frame / natural.height) * zoom;
  const limitX = Math.max(0, (natural.width * scale - frame) / 2);
  const limitY = Math.max(0, (natural.height * scale - frame) / 2);
  return {
    x: Math.min(limitX, Math.max(-limitX, offset.x)),
    y: Math.min(limitY, Math.max(-limitY, offset.y)),
  };
}

function toFile(canvas: HTMLCanvasElement, name: string) {
  return new Promise<File | null>((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          resolve(null);
          return;
        }
        const extension = blob.type === "image/webp" ? "webp" : "png";
        resolve(
          new File([blob], `${name}.${extension}`, {
            type: blob.type || "image/png",
          }),
        );
      },
      "image/webp",
      0.9,
    );
  });
}

export function PhotoCropper({
  file,
  shape = "circle",
  title = "Adjust photo",
  onCancel,
  onConfirm,
}: PhotoCropperProps) {
  const [source, setSource] = useState("");
  const [natural, setNatural] = useState<Size | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });
  const [busy, setBusy] = useState(false);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const drag = useRef<{ pointer: Point; start: Point } | null>(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      imageRef.current = image;
      setSource(url);
      setNatural({ width: image.naturalWidth, height: image.naturalHeight });
    };
    image.src = url;
    return () => {
      image.onload = null;
      URL.revokeObjectURL(url);
    };
  }, [file]);

  const scale = natural
    ? Math.max(frame / natural.width, frame / natural.height) * zoom
    : 1;

  function updateZoom(next: number) {
    const value = Math.min(maxZoom, Math.max(1, next));
    setZoom(value);
    if (natural) setOffset((current) => clampOffset(current, natural, value));
  }

  function move(next: Point) {
    if (natural) setOffset(clampOffset(next, natural, zoom));
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = {
      pointer: { x: event.clientX, y: event.clientY },
      start: offset,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const current = drag.current;
    if (!current) return;
    move({
      x: current.start.x + event.clientX - current.pointer.x,
      y: current.start.y + event.clientY - current.pointer.y,
    });
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.shiftKey ? 24 : 6;
    const moves: Record<string, Point> = {
      ArrowLeft: { x: offset.x + step, y: offset.y },
      ArrowRight: { x: offset.x - step, y: offset.y },
      ArrowUp: { x: offset.x, y: offset.y + step },
      ArrowDown: { x: offset.x, y: offset.y - step },
    };
    const next = moves[event.key];
    if (!next) return;
    event.preventDefault();
    move(next);
  }

  async function confirm() {
    const image = imageRef.current;
    if (!image || !natural) return;
    setBusy(true);
    const canvas = document.createElement("canvas");
    canvas.width = output;
    canvas.height = output;
    const context = canvas.getContext("2d");
    if (!context) {
      setBusy(false);
      return;
    }
    const ratio = output / frame;
    const width = natural.width * scale;
    const height = natural.height * scale;
    context.imageSmoothingQuality = "high";
    context.drawImage(
      image,
      (frame / 2 + offset.x - width / 2) * ratio,
      (frame / 2 + offset.y - height / 2) * ratio,
      width * ratio,
      height * ratio,
    );
    const cropped = await toFile(canvas, "photo");
    setBusy(false);
    if (cropped) onConfirm(cropped);
  }

  const mask = shape === "circle" ? "rounded-full" : "rounded-[28%]";

  return (
    <Dialog labelledBy="photo-cropper-title" onClose={onCancel}>
      <DialogHeader
        id="photo-cropper-title"
        title={title}
        description="Drag to reposition. Use the slider to zoom."
        onClose={onCancel}
      />
      <div className="flex flex-col items-center gap-5 px-6 pb-6">
        <div
          role="application"
          aria-label="Photo position"
          tabIndex={0}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onWheel={(event) => updateZoom(zoom - event.deltaY * 0.002)}
          onKeyDown={handleKeyDown}
          style={{ width: frame, height: frame }}
          className="relative shrink-0 cursor-grab touch-none overflow-hidden rounded-2xl bg-raised select-none active:cursor-grabbing"
        >
          {source && natural ? (
            <span
              aria-hidden="true"
              style={{
                width: natural.width * scale,
                height: natural.height * scale,
                backgroundImage: `url("${source}")`,
                transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px))`,
              }}
              className="pointer-events-none absolute top-1/2 left-1/2 bg-cover bg-center"
            />
          ) : null}
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-3 shadow-[0_0_0_999px_rgba(10,10,11,0.55)] ring-2 ring-white/80",
              mask,
            )}
          />
        </div>
        <label className="flex w-full max-w-70 items-center gap-3 text-muted">
          <span className="sr-only">Zoom</span>
          <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
            <rect
              x="5"
              y="5"
              width="14"
              height="14"
              rx="3"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
          <input
            type="range"
            min={1}
            max={maxZoom}
            step={0.01}
            value={zoom}
            onChange={(event) => updateZoom(Number(event.target.value))}
            className="h-1 flex-1 cursor-pointer accent-fg"
          />
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <rect
              x="3"
              y="3"
              width="18"
              height="18"
              rx="4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
        </label>
      </div>
      <DialogFooter className="justify-end">
        <Button variant="outline" shape="rounded" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          shape="rounded"
          onClick={confirm}
          disabled={!natural || busy}
          aria-busy={busy}
        >
          Apply
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
