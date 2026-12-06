"use client";

import { ImagePlusIcon } from "lucide-react";
import { cn } from "cn";
import { DropzoneState } from "react-dropzone";
import { PhotoGrid } from "./photo-grid";
import { Photo } from "@/types/photo-album";

interface ImageDropZoneProps extends DropzoneState {
  photos: Photo[];
  backgroundColor?: string;
}

function isDarkColor(hexColor: string): boolean {
  let hex = hexColor.replace("#", "");
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (hex.length !== 6) return false;

  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);

  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.5;
}

export function ImageDropZone({
  getInputProps,
  getRootProps,
  isDragActive,
  photos,
  backgroundColor,
}: ImageDropZoneProps) {
  const isDark = backgroundColor ? isDarkColor(backgroundColor) : false;

  const customStyle: React.CSSProperties = backgroundColor
    ? ({
        "--pattern-bg-color": backgroundColor,
        "--pattern-dot-base": isDark ? "#ffffff" : "var(--foreground)",
        backgroundColor: "var(--pattern-bg-color)",
      } as React.CSSProperties)
    : {};

  return (
    <div
      style={customStyle}
      className={cn(
        "bg-dots w-full h-full flex flex-col space-y-4 items-center justify-center transition-colors rounded-md",
        Boolean(photos.length) ? "cursor-default" : "cursor-pointer",
        isDark
          ? "text-white/80 hover:text-white"
          : isDragActive
            ? "text-foreground"
            : "text-muted-foreground hover:text-foreground",
      )}
      {...getRootProps()}
    >
      <input {...getInputProps()} />

      {Boolean(photos.length) ? (
        <PhotoGrid photos={photos} />
      ) : (
        <>
          <ImagePlusIcon size={60} />
          <p>
            {isDragActive
              ? "¡Archivo en proceso de subir!"
              : "Arrastra y suelta imágenes aquí, o haz clic para seleccionar."}
          </p>
        </>
      )}
    </div>
  );
}
