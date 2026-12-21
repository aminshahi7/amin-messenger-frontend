"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, PointerEvent } from "react";
import {
  IconAlert,
  IconCheck,
  IconCheckCircle,
  IconImage,
} from "@/app/components/icons";

type ProfilePicturePickerProps = {
  onChange: (picture: File | null) => void;
};

type CropOffset = {
  x: number;
  y: number;
};

const CROP_SIZE = 256;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

export default function ProfilePicturePicker({ onChange }: ProfilePicturePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const sourceImageRef = useRef<HTMLImageElement | null>(null);
  const dragStartRef = useRef<{
    pointerId: number;
    pointerX: number;
    pointerY: number;
    offset: CropOffset;
  } | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageSize, setImageSize] = useState<{ width: number; height: number } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<CropOffset>({ x: 0, y: 0 });
  const [error, setError] = useState("");
  const [cropApplied, setCropApplied] = useState(false);

  useEffect(() => {
    return () => {
      if (imageUrl) URL.revokeObjectURL(imageUrl);
    };
  }, [imageUrl]);

  const getBaseScale = () => {
    if (!imageSize) return 1;
    return Math.max(CROP_SIZE / imageSize.width, CROP_SIZE / imageSize.height);
  };

  const clampOffset = (nextOffset: CropOffset, nextZoom: number): CropOffset => {
    if (!imageSize) return nextOffset;

    const scale = getBaseScale() * nextZoom;
    const maxX = Math.max(0, (imageSize.width * scale - CROP_SIZE) / 2);
    const maxY = Math.max(0, (imageSize.height * scale - CROP_SIZE) / 2);

    return {
      x: Math.max(-maxX, Math.min(maxX, nextOffset.x)),
      y: Math.max(-maxY, Math.min(maxY, nextOffset.y)),
    };
  };

  const clearSelection = () => {
    setImageUrl(null);
    setImageSize(null);
    sourceImageRef.current = null;
    setCropApplied(false);
    onChange(null);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      clearSelection();
      setError("Please choose a JPEG, PNG, or WebP image.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      clearSelection();
      setError("The image must be no larger than 5 MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setImageSize(null);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setCropApplied(false);
    onChange(null);

    const nextImageUrl = URL.createObjectURL(file);
    setImageUrl(nextImageUrl);

    const image = new window.Image();
    image.onload = () => {
      if (image.src !== nextImageUrl) return;
      sourceImageRef.current = image;
      setImageSize({ width: image.naturalWidth, height: image.naturalHeight });
    };
    image.onerror = () => {
      if (image.src !== nextImageUrl) return;
      clearSelection();
      setError("The image could not be opened.");
      if (inputRef.current) inputRef.current.value = "";
    };
    image.src = nextImageUrl;
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!imageSize) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStartRef.current = {
      pointerId: event.pointerId,
      pointerX: event.clientX,
      pointerY: event.clientY,
      offset,
    };
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const dragStart = dragStartRef.current;
    if (!dragStart || dragStart.pointerId !== event.pointerId) return;

    setOffset(clampOffset({
      x: dragStart.offset.x + event.clientX - dragStart.pointerX,
      y: dragStart.offset.y + event.clientY - dragStart.pointerY,
    }, zoom));
    setCropApplied(false);
    onChange(null);
  };

  const handlePointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current?.pointerId === event.pointerId) {
      dragStartRef.current = null;
    }
  };

  const handleZoomChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextZoom = Number(event.target.value);
    setZoom(nextZoom);
    setOffset((current) => clampOffset(current, nextZoom));
    setCropApplied(false);
    onChange(null);
  };

  const applyCrop = () => {
    const image = sourceImageRef.current;
    if (!image || !imageSize) return;

    const renderScale = getBaseScale() * zoom;
    const renderedWidth = imageSize.width * renderScale;
    const renderedHeight = imageSize.height * renderScale;
    const imageLeft = (CROP_SIZE - renderedWidth) / 2 + offset.x;
    const imageTop = (CROP_SIZE - renderedHeight) / 2 + offset.y;
    const sourceSize = CROP_SIZE / renderScale;
    const sourceX = Math.max(0, Math.min(
      imageSize.width - sourceSize,
      -imageLeft / renderScale,
    ));
    const sourceY = Math.max(0, Math.min(
      imageSize.height - sourceSize,
      -imageTop / renderScale,
    ));
    const canvas = document.createElement("canvas");
    canvas.width = 512;
    canvas.height = 512;
    const context = canvas.getContext("2d");
    if (!context) {
      setError("The image crop could not be processed.");
      return;
    }

    context.drawImage(
      image,
      sourceX,
      sourceY,
      sourceSize,
      sourceSize,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    canvas.toBlob((blob) => {
      if (!blob) {
        setError("The image crop could not be processed.");
        return;
      }

      onChange(new File([blob], "profile-picture.jpg", {
        type: "image/jpeg",
        lastModified: Date.now(),
      }));
      setError("");
      setCropApplied(true);
    }, "image/jpeg", 0.9);
  };

  const clearImage = () => {
    clearSelection();
    setError("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const baseScale = getBaseScale();

  return (
    <div className="space-y-3.5">
      <div>
        <label
          htmlFor="profilePicture"
          className="mb-2 block text-sm font-medium text-ink-soft"
        >
          Profile picture <span className="font-normal text-faint">(optional)</span>
        </label>
        <label
          htmlFor="profilePicture"
          className="group flex cursor-pointer items-center gap-3.5 rounded-2xl border border-dashed border-line-strong bg-surface/70 p-3.5 transition-all duration-200 hover:border-accent/60 hover:bg-surface focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/15"
        >
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-ink transition-transform duration-200 group-hover:scale-105">
            <IconImage className="h-5 w-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-ink">
              {imageUrl ? "Choose a different image" : "Upload an image"}
            </span>
            <span className="mt-0.5 block text-xs text-muted">
              PNG, JPEG or WebP &middot; up to 5 MB
            </span>
          </span>
          <span className="chip hidden sm:inline-flex">Browse</span>
          <input
            ref={inputRef}
            id="profilePicture"
            type="file"
            accept="image/png, image/jpeg, image/webp"
            onChange={handleFileChange}
            className="sr-only"
          />
        </label>
      </div>

      {imageUrl && (
        <div className="animate-pop space-y-4 rounded-2xl border border-line bg-surface-2/70 p-4">
          <p className="text-xs leading-5 text-muted">
            Drag the image inside the square and fine-tune the framing with the zoom
            slider.
          </p>
          <div
            role="group"
            aria-label="Choose a square profile picture crop"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative mx-auto h-64 w-64 touch-none overflow-hidden rounded-[1.5rem] bg-[#0b1020] ring-2 ring-accent/70 ring-offset-2 ring-offset-surface-2"
            style={{ cursor: imageSize ? "grab" : "wait" }}
          >
            {imageSize && (
              <Image
                src={imageUrl}
                alt="Preview of the profile picture crop"
                width={imageSize.width}
                height={imageSize.height}
                unoptimized
                draggable={false}
                style={{
                  position: "absolute",
                  left: `calc(50% + ${offset.x}px)`,
                  top: `calc(50% + ${offset.y}px)`,
                  width: imageSize.width * baseScale * zoom,
                  height: "auto",
                  maxWidth: "none",
                  transform: "translate(-50%, -50%)",
                  pointerEvents: "none",
                }}
              />
            )}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 rounded-2xl border border-white/35"
            />
          </div>

          <label className="flex items-center gap-3 text-xs font-medium text-muted">
            <span className="shrink-0">Zoom</span>
            <input
              type="range"
              min="1"
              max="3"
              step="0.01"
              value={zoom}
              onChange={handleZoomChange}
              disabled={!imageSize}
              className="h-1.5 w-full cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
            />
            <span className="w-10 shrink-0 text-right font-mono text-[11px] text-ink-soft">
              {zoom.toFixed(2)}&times;
            </span>
          </label>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={applyCrop}
              disabled={!imageSize}
              className="btn-modern btn-primary-modern h-10 flex-1 px-3 text-xs sm:text-sm"
            >
              <IconCheck className="h-4 w-4" />
              Apply square crop
            </button>
            <button
              type="button"
              onClick={clearImage}
              className="btn-modern btn-ghost-modern h-10 px-4 text-xs sm:text-sm"
            >
              Remove
            </button>
          </div>

          {cropApplied && (
            <p
              className="flex items-center gap-1.5 text-xs font-medium text-success"
              role="status"
            >
              <IconCheckCircle className="h-4 w-4 shrink-0" />
              Profile picture selected and cropped.
            </p>
          )}
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-danger/25 bg-danger/10 px-3 py-2 text-xs font-medium text-danger"
        >
          <IconAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
