"use client";

import { ImagePlusIcon } from "lucide-react";
import { cn } from "cn";
import { DropzoneState } from "react-dropzone";
import { PhotoGrid } from "./photo-grid";
import { Photo } from "@/types/photo-album";
import { getPageBackgroundStyle } from "@/lib/page-background";

interface ImageDropZoneProps extends DropzoneState {
  photos: Photo[];
  backgroundColor?: string;
}

export function ImageDropZone({
  getInputProps,
  getRootProps,
  isDragActive,
  photos,
  backgroundColor,
}: ImageDropZoneProps) {
  const { isDark, style: customStyle } = getPageBackgroundStyle(backgroundColor);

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
