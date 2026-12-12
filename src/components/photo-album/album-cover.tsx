"use client";

import { useEffect } from "react";
import Image from "next/image";
import { ImagePlusIcon } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { toast } from "sonner";
import { cn } from "cn";
import { Page } from "@/types/photo-album";
import {
  ACCEPTED_FILE_TYPES,
  COVER_TYPOGRAPHY_OPTIONS,
  DEFAULT_ALBUM_COVER,
} from "@/lib/constants";
import { getPageBackgroundStyle } from "@/lib/page-background";
import { readImageAsPhoto } from "@/lib/read-image-file";
import { useAlbumPhotoStore } from "@/store/use-album-photo-store";
import { ToastRejections } from "./toast-rejections";

interface AlbumCoverProps {
  page: Page;
}

export function AlbumCover({ page }: AlbumCoverProps) {
  const updateCover = useAlbumPhotoStore((state) => state.updateCover);
  const { isDark, style } = getPageBackgroundStyle(page.backgroundColor);

  const cover = {
    ...DEFAULT_ALBUM_COVER,
    ...page.cover,
  };

  const typographyClassName =
    COVER_TYPOGRAPHY_OPTIONS[cover.typographyStyle]?.className ??
    COVER_TYPOGRAPHY_OPTIONS[DEFAULT_ALBUM_COVER.typographyStyle].className;

  const typographyColor = cover.typographyColor || (isDark ? "#ffffff" : undefined);

  const { getRootProps, getInputProps, isDragActive, fileRejections } = useDropzone({
    accept: ACCEPTED_FILE_TYPES,
    maxFiles: 1,
    multiple: false,
    onDrop: async (acceptedFiles) => {
      const file = acceptedFiles[0];
      if (!file) return;

      try {
        const photo = await readImageAsPhoto(file);
        updateCover({ photo });
      } catch {
        toast.error("Error al cargar la foto de portada");
      }
    },
  });

  useEffect(() => {
    if (fileRejections.length === 0) return;

    const tooMany = fileRejections.filter(({ errors }) =>
      errors.some(({ code }) => code === "too-many-files"),
    );
    const invalidType = fileRejections.filter(({ errors }) =>
      errors.some(({ code }) => code === "file-invalid-type"),
    );

    if (tooMany.length > 0) {
      toast.warning(
        "Error al cargar",
        ToastRejections({
          id: "cover-too-many-files",
          files: tooMany.map(({ file }) => file),
          message: "Solo se permite 1 foto de portada",
        }),
      );
    }

    if (invalidType.length > 0) {
      toast.error(
        "Error al cargar",
        ToastRejections({
          id: "cover-invalid-file-type",
          files: invalidType.map(({ file }) => file),
          message: "Solo se permiten archivos tipo imagen",
        }),
      );
    }
  }, [fileRejections]);

  return (
    <div
      style={style}
      className={cn(
        "bg-background w-full h-full flex flex-col items-center justify-center gap-4 p-6 transition-colors rounded-md overflow-hidden",
        isDark ? "text-white/90" : "text-foreground",
      )}
    >
      <div
        {...getRootProps()}
        className={cn(
          "group relative w-full max-w-64 sm:max-w-72 flex-1 min-h-0 max-h-52 rounded-md border-2 transition-colors flex flex-col items-center justify-center gap-2 overflow-hidden cursor-pointer",
          cover.photo
            ? "border-solid border-border/80 bg-background/40 shadow-sm"
            : "border-dashed",
          !cover.photo &&
            (isDark
              ? "border-white/40 hover:border-white/80 text-white/80 hover:text-white"
              : isDragActive
                ? "border-foreground text-foreground bg-accent/30"
                : "border-muted-foreground/50 text-muted-foreground hover:border-foreground hover:text-foreground"),
        )}
      >
        <input {...getInputProps()} />
        {cover.photo ? (
          <>
            <Image
              src={cover.photo.url}
              alt={cover.title || "Foto de portada"}
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/45 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 text-white text-xs font-medium">
              <ImagePlusIcon className="size-5" />
              <span>Cambiar foto</span>
            </div>
          </>
        ) : (
          <>
            <ImagePlusIcon className="size-9 shrink-0" />
            <p className="text-xs text-center px-3 text-balance">
              {isDragActive
                ? "¡Suelta la foto de portada!"
                : "Arrastra o haz clic para agregar foto de portada"}
            </p>
          </>
        )}
      </div>

      <div
        className={cn("w-full max-w-lg text-center space-y-1 shrink-0", typographyClassName)}
        style={{ color: typographyColor }}
      >
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight line-clamp-2 wrap-words">
          {cover.title ? cover.title : <span className="opacity-40">Sin título</span>}
        </h1>
        {cover.subtitle && (
          <p className="text-sm sm:text-base opacity-80 line-clamp-2 wrap-words">
            {cover.subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
