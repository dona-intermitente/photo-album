"use client";

import { BookHeartIcon } from "@/components/icons/book-heart-icon";
import { Button } from "@/components/ui/button";
import { Download, Layers, Palette } from "lucide-react";
import { PageManager } from "@/components/photo-album/page-manager";
import { GlobalStyles } from "@/components/photo-album/global-styles";
import { NewAlbumDialog } from "@/components/photo-album/new-album-dialog";
import { useAppFlowStore } from "@/store/use-app-flow-store";
import { useExportAlbumPdf } from "@/components/photo-album/use-export-album-pdf";

export function FloatingDock() {
  const phase = useAppFlowStore((state) => state.phase);
  const activeModal = useAppFlowStore((state) => state.activeModal);
  const openModal = useAppFlowStore((state) => state.openModal);
  const closeModal = useAppFlowStore((state) => state.closeModal);
  const { isExporting, exportAlbum } = useExportAlbumPdf();

  const isPlatformActive = phase === "PLATFORM_ACTIVE" || phase === "MODAL_OPEN";

  return (
    <aside
      aria-label="Herramientas de edición"
      className="animate-in duration-700 slide-in-from-top-100 space-y-6 rounded-b-full bg-primary px-2 py-5 text-primary-foreground"
    >
      <NewAlbumDialog
        open={activeModal === "newAlbum"}
        onOpenChange={(open) => (open ? openModal("newAlbum") : closeModal("newAlbum"))}
        trigger={
          <Button
            variant="ghost"
            size="icon"
            aria-label="Iniciar nuevo álbum"
            disabled={!isPlatformActive}
          >
            <BookHeartIcon className="size-6" />
          </Button>
        }
      />

      <div className="flex flex-col gap-2">
        <PageManager
          side="right"
          align="start"
          open={activeModal === "pageManager"}
          onOpenChange={(open) => (open ? openModal("pageManager") : closeModal("pageManager"))}
          trigger={
            <Button
              variant="ghost"
              size="icon"
              aria-label="Capas y páginas"
              disabled={!isPlatformActive}
            >
              <Layers />
            </Button>
          }
        />
        <GlobalStyles
          side="right"
          align="start"
          open={activeModal === "globalStyles"}
          onOpenChange={(open) => (open ? openModal("globalStyles") : closeModal("globalStyles"))}
          trigger={
            <Button
              variant="ghost"
              size="icon"
              aria-label="Paleta y estilos"
              disabled={!isPlatformActive}
            >
              <Palette />
            </Button>
          }
        />
      </div>

      <Button
        variant="ghost"
        size="icon"
        aria-label="Exportar álbum a PDF"
        title="Exportar álbum a PDF"
        disabled={!isPlatformActive || isExporting}
        onClick={() => void exportAlbum()}
      >
        <Download />
      </Button>
    </aside>
  );
}
