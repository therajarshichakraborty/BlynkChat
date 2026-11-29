"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { cn } from "@/lib/utils/cn";
import { MinusIcon } from "@/components/icons/minus-icon";
import { PlusIcon } from "@/components/icons/plus-icon";
import { Button } from "./button";
import { Dialog, DialogFooter, DialogHeader } from "./dialog";
import { IconButton } from "./icon-button";
import { Spinner } from "./spinner";

type PhotoCropperProps = {
  file: File;
  shape?: "circle" | "rounded";
  title?: string;
  onCancel: () => void;
  onConfirm: (file: File) => void;
};

type Size = { width: number; height: number };
type Point = { x: number; y: number };

const frame = 304;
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
  const [dragging, setDragging] = useState(false);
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

  function endDrag() {
    drag.current = null;
    setDragging(false);
  }

  function reset() {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
  }

  function move(next: Point) {
    if (natural) setOffset(clampOffset(next, natural, zoom));
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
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

  const progress = ((zoom - 1) / (maxZoom - 1)) * 100;
  const changed = zoom !== 1 || offset.x !== 0 || offset.y !== 0;

  return (
    <Dialog labelledBy="photo-cropper-title" onClose={onCancel}>
      <DialogHeader
        id="photo-cropper-title"
        title={title}
        description="Drag to reposition, scroll or use the slider to zoom."
        onClose={onCancel}
      />
      <div className="flex flex-col items-center gap-5 px-6 pb-6">
        <div
          role="application"
          aria-label="Photo position. Use the arrow keys to move it."
          tabIndex={0}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onWheel={(event) => updateZoom(zoom - event.deltaY * 0.002)}
          onKeyDown={handleKeyDown}
          style={{ width: frame, height: frame }}
          className="relative shrink-0 cursor-grab touch-none overflow-hidden rounded-[22px] bg-[#0b0b0c] select-none focus-visible:outline-offset-4 active:cursor-grabbing"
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
              className="pointer-events-none absolute top-1/2 left-1/2 animate-fade-in bg-cover bg-center"
            />
          ) : (
            <span className="absolute inset-0 grid place-items-center text-white/60">
              <Spinner />
            </span>
          )}
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute inset-4 overflow-hidden shadow-[0_0_0_999px_rgba(8,8,9,0.62)] ring-1 ring-white/70",
              mask,
            )}
          >
            <span
              className={cn(
                "absolute inset-0 bg-[linear-gradient(to_right,transparent_calc(33.33%-0.5px),rgba(255,255,255,0.35)_calc(33.33%-0.5px),rgba(255,255,255,0.35)_calc(33.33%+0.5px),transparent_calc(33.33%+0.5px),transparent_calc(66.66%-0.5px),rgba(255,255,255,0.35)_calc(66.66%-0.5px),rgba(255,255,255,0.35)_calc(66.66%+0.5px),transparent_calc(66.66%+0.5px)),linear-gradient(to_bottom,transparent_calc(33.33%-0.5px),rgba(255,255,255,0.35)_calc(33.33%-0.5px),rgba(255,255,255,0.35)_calc(33.33%+0.5px),transparent_calc(33.33%+0.5px),transparent_calc(66.66%-0.5px),rgba(255,255,255,0.35)_calc(66.66%-0.5px),rgba(255,255,255,0.35)_calc(66.66%+0.5px),transparent_calc(66.66%+0.5px))] transition-opacity duration-300",
                dragging ? "opacity-100" : "opacity-0",
              )}
            />
          </span>
        </div>
        <div className="flex w-full items-center gap-2">
          <IconButton
            label="Zoom out"
            size="sm"
            onClick={() => updateZoom(zoom - 0.25)}
            disabled={zoom <= 1}
          >
            <MinusIcon size={16} />
          </IconButton>
          <label className="flex flex-1 items-center">
            <span className="sr-only">Zoom</span>
            <input
              type="range"
              min={1}
              max={maxZoom}
              step={0.01}
              value={zoom}
              onChange={(event) => updateZoom(Number(event.target.value))}
              style={{ ["--range-fill" as string]: `${progress}%` }}
              className="range w-full"
            />
          </label>
          <IconButton
            label="Zoom in"
            size="sm"
            onClick={() => updateZoom(zoom + 0.25)}
            disabled={zoom >= maxZoom}
          >
            <PlusIcon size={16} />
          </IconButton>
        </div>
      </div>
      <DialogFooter>
        <button
          type="button"
          onClick={reset}
          disabled={!changed}
          className="mr-auto text-sm font-medium text-muted transition-colors duration-200 hover:text-fg disabled:opacity-40"
        >
          Reset
        </button>
        <Button variant="outline" shape="rounded" onClick={onCancel}>
          Cancel
        </Button>
        <Button
          shape="rounded"
          onClick={confirm}
          disabled={!natural || busy}
          aria-busy={busy}
          className="min-w-24"
        >
          {busy ? <Spinner /> : null}
          Apply
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
