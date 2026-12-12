import { ACCEPTED_FILE_TYPES } from "@/lib/constants";
import type { Photo } from "@/types/photo-album";

const ACCEPTED_EXTENSIONS = Object.values(ACCEPTED_FILE_TYPES)
  .flat()
  .map((ext) => ext.toLowerCase());

export function isAcceptedImageFile(file: File): boolean {
  const lowerName = file.name.toLowerCase();
  const hasValidExt = ACCEPTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasValidMime =
    file.type === "image/png" || file.type === "image/jpeg" || file.type === "image/jpg";

  return hasValidMime || hasValidExt;
}

export function readImageAsPhoto(file: File): Promise<Photo> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onloadend = () => {
      if (typeof reader.result !== "string") {
        reject(new Error(`Failed to read image file: ${file.name}`));
        return;
      }

      const uniqueSuffix =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID().slice(0, 8)
          : Math.random().toString(36).slice(2, 10);

      resolve({
        id: `${file.name}-${uniqueSuffix}`,
        url: reader.result,
      });
    };

    reader.onerror = () => {
      reject(reader.error ?? new Error(`Failed to read image file: ${file.name}`));
    };

    reader.readAsDataURL(file);
  });
}
