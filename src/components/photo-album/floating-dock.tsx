"use client";

import { BookHeartIcon } from "@/components/icons/book-heart-icon";
import { Button } from "@/components/ui/button";
import { Layers, Palette, Upload } from "lucide-react";
import { PageManager } from "@/components/photo-album/page-manager";
import { GlobalStyles } from "@/components/photo-album/global-styles";
import { NewAlbumDialog } from "@/components/photo-album/new-album-dialog";

export function FloatingDock() {
  return (
    <aside
      aria-label="Herramientas de edición"
      className="animate-in duration-700 slide-in-from-top-100 space-y-6 rounded-b-full bg-primary px-2 py-5 text-primary-foreground"
    >
      <NewAlbumDialog
        trigger={
          <Button variant="ghost" size="icon" aria-label="Iniciar nuevo álbum">
            <BookHeartIcon className="size-6" />
          </Button>
        }
      />

      <div className="flex flex-col gap-2">
        <PageManager
          side="right"
          align="start"
          trigger={
            <Button variant="ghost" size="icon" aria-label="Capas y páginas">
              <Layers />
            </Button>
          }
        />
        <GlobalStyles
          side="right"
          align="start"
          trigger={
            <Button variant="ghost" size="icon" aria-label="Paleta y estilos">
              <Palette />
            </Button>
          }
        />
      </div>

      <Button variant="ghost" size="icon" aria-label="Subir contenido">
        <Upload />
      </Button>
    </aside>
  );
}
