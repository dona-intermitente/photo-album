"use client";

import { useCallback, useState } from "react";
import { toast } from "sonner";
import { exportAlbumToPdf } from "@/lib/export-album-pdf";
import { useAlbumPhotoStore } from "@/store/use-album-photo-store";

export function useExportAlbumPdf() {
  const pages = useAlbumPhotoStore((state) => state.pages);
  const [isExporting, setIsExporting] = useState(false);

  const exportAlbum = useCallback(async () => {
    if (isExporting) {
      return;
    }

    setIsExporting(true);

    try {
      await exportAlbumToPdf(pages);
      toast.success("Álbum exportado en PDF");
    } catch (error) {
      console.error("Error exporting album to PDF:", error);
      toast.error("No se pudo exportar el álbum");
    } finally {
      setIsExporting(false);
    }
  }, [isExporting, pages]);

  return { isExporting, exportAlbum };
}
