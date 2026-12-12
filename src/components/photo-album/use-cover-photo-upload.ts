"use client";

import { useRef } from "react";
import { toast } from "sonner";
import { isAcceptedImageFile, readImageAsPhoto } from "@/lib/read-image-file";
import { useAlbumPhotoStore } from "@/store/use-album-photo-store";
import { ToastRejections } from "./toast-rejections";

export function useCoverPhotoUpload(toastId: string) {
  const inputRef = useRef<HTMLInputElement>(null);
  const updateCover = useAlbumPhotoStore((state) => state.updateCover);

  const openFilePicker = () => {
    inputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    if (!isAcceptedImageFile(file)) {
      toast.error(
        "Error al cargar",
        ToastRejections({
          id: toastId,
          files: [file],
          message: "Solo se permiten archivos tipo imagen",
        }),
      );
      return;
    }

    try {
      const photo = await readImageAsPhoto(file);
      updateCover({ photo });
    } catch {
      toast.error("Error al cargar la foto de portada");
    }
  };

  return { inputRef, openFilePicker, handleFileChange };
}
