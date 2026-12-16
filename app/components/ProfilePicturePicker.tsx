"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, PointerEvent } from "react";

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
      setError("Bitte wähle ein JPEG-, PNG- oder WebP-Bild aus.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      clearSelection();
      setError("Das Bild darf höchstens 5 MB groß sein.");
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
      setError("Das Bild konnte nicht geöffnet werden.");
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
      setError("Der Bildausschnitt konnte nicht verarbeitet werden.");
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
        setError("Der Bildausschnitt konnte nicht verarbeitet werden.");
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
    <div className="space-y-3">
      <label htmlFor="profilePicture" className="text-sm font-medium text-slate-300">
        Profilbild (optional)
      </label>
      <input
        ref={inputRef}
        id="profilePicture"
        type="file"
        accept="image/png, image/jpeg, image/webp"
        onChange={handleFileChange}
        className="w-full cursor-pointer rounded-xl border border-slate-700 bg-slate-800/70 text-sm text-slate-300 file:mr-4 file:border-0 file:bg-blue-600 file:px-4 file:py-3 file:font-semibold file:text-white hover:file:bg-blue-500"
      />

      {imageUrl && (
        <div className="space-y-3">
          <p className="text-xs text-slate-400">
            Verschiebe das Bild im Quadrat und passe den Ausschnitt mit dem Regler an.
          </p>
          <div
            role="group"
            aria-label="Quadratischen Profilbildausschnitt auswählen"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative mx-auto h-64 w-64 touch-none overflow-hidden rounded-xl bg-slate-800 ring-2 ring-blue-400"
            style={{ cursor: imageSize ? "grab" : "wait" }}
          >
            {imageSize && (
              <Image
                src={imageUrl}
                alt="Vorschau des Profilbildausschnitts"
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
          </div>
          <label className="block text-xs text-slate-300">
            Zoom
            <input
              type="range"
              min="1"
              max="3"
              step="0.01"
              value={zoom}
              onChange={handleZoomChange}
              disabled={!imageSize}
              className="mt-2 block w-full accent-blue-500"
            />
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={applyCrop}
              disabled={!imageSize}
              className="flex-1 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              Quadratischen Ausschnitt übernehmen
            </button>
            <button
              type="button"
              onClick={clearImage}
              className="rounded-lg border border-slate-600 px-3 py-2 text-sm text-slate-300 hover:bg-slate-800"
            >
              Entfernen
            </button>
          </div>
          {cropApplied && (
            <p className="text-xs text-green-300" role="status">
              Profilbild ist ausgewählt.
            </p>
          )}
        </div>
      )}

      {error && <p role="alert" className="text-sm text-red-300">{error}</p>}
    </div>
  );
}
