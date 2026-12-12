"use client";

import { DragDropProvider, DragEndEvent } from "@dnd-kit/react";
import { isSortable, useSortable } from "@dnd-kit/react/sortable";
import { GripVertical, ImageOffIcon, Trash2 } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { useAlbumPhotoStore } from "@/store/use-album-photo-store";
import { Page } from "@/types/photo-album";
import { cn } from "cn";
import { ConfirmDeleted } from "./confirm-deleted";
import { useState } from "react";
import Image from "next/image";
import { BookHeartIcon } from "../icons/book-heart-icon";
import { DEFAULT_ALBUM_COVER } from "@/lib/constants";

interface CoverPageItemProps {
  page: Page;
  isActive: boolean;
  onSelect: () => void;
}

function CoverPageItem({ page, isActive, onSelect }: CoverPageItemProps) {
  const coverPhoto = page.cover?.photo;
  const coverTitle = page.cover?.title || DEFAULT_ALBUM_COVER.title;

  return (
    <div
      onClick={onSelect}
      className={cn(
        "transition-all rounded-sm",
        isActive ? "bg-accent" : "cursor-pointer hover:bg-accent/50",
      )}
    >
      <div className="flex items-center justify-between p-1">
        <div className="flex items-center gap-2 min-w-0">
          <div className="relative size-10 shrink-0 rounded-xs overflow-hidden flex items-center justify-center bg-muted/40">
            {coverPhoto ? (
              <Image
                src={coverPhoto.url}
                alt={coverTitle}
                fill
                className="object-cover"
                quality={60}
              />
            ) : (
              <BookHeartIcon className="size-6 text-muted-foreground" />
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium leading-tight">Portada</p>
            <p className="text-xs text-muted-foreground truncate">{coverTitle}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

interface PageItemProps {
  page: Page;
  index: number;
  displayNumber: number;
  isActive: boolean;
  canDelete: boolean;
  onSelect: () => void;
  onRequestDelete: () => void;
}

function PageItem({
  page,
  index,
  displayNumber,
  isActive,
  canDelete,
  onSelect,
  onRequestDelete,
}: PageItemProps) {
  const { ref, handleRef } = useSortable({ id: page.id, index });

  return (
    <div
      ref={ref}
      onClick={onSelect}
      className={cn(
        "transition-all rounded-sm",
        isActive ? "bg-accent" : "cursor-pointer hover:bg-accent/50",
      )}
    >
      <div className="flex items-center justify-between p-1">
        <div className="flex items-center gap-1 min-w-0">
          <button
            type="button"
            ref={handleRef}
            aria-label={`Mover página ${displayNumber}`}
            onClick={(e) => e.stopPropagation()}
            className="cursor-grab text-muted-foreground hover:text-foreground active:cursor-grabbing"
          >
            <GripVertical className="size-4" />
          </button>
          <div className="flex gap-2 items-center min-w-0">
            <div className="relative size-10 shrink-0 rounded-xs overflow-hidden">
              {Boolean(page.photos.length) ? (
                <Image
                  src={page.photos[0].url}
                  alt={page.photos[0].id}
                  fill
                  className="object-cover"
                  quality={60}
                />
              ) : (
                <ImageOffIcon size={40} className="text-muted-foreground" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium leading-tight">Página {displayNumber}</p>
              <p className="text-xs text-muted-foreground">
                {page.photos.length === 1 ? "1 foto" : `${page.photos.length} fotos`}
              </p>
            </div>
          </div>
        </div>

        <Button
          type="button"
          variant="destructive"
          size="icon-xs"
          disabled={!canDelete}
          aria-label={`Eliminar página ${displayNumber}`}
          onClick={(e) => {
            e.stopPropagation();
            onRequestDelete();
          }}
        >
          <Trash2 />
        </Button>
      </div>
    </div>
  );
}

interface PageManagerProps {
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
}

export function PageManager({
  trigger,
  open,
  onOpenChange,
  side = "right",
  align = "start",
}: PageManagerProps) {
  const [pageToDelete, setPageToDelete] = useState<number | null>(null);
  const { pages, currentPageIndex, deletePage, reorderPages, setCurrentPageIndex } =
    useAlbumPhotoStore();

  const coverPage = pages.find((page) => page.isCover);
  const coverIndex = coverPage ? pages.indexOf(coverPage) : -1;
  const contentPages = pages.filter((page) => !page.isCover);

  const handleDragEnd = (event: DragEndEvent) => {
    if (event.canceled) return;

    const source = event.operation.source;
    if (!isSortable(source)) return;

    const { initialIndex, index: newIndex } = source;
    if (initialIndex === newIndex) return;

    const updatedContent = [...contentPages];
    const [moved] = updatedContent.splice(initialIndex, 1);
    updatedContent.splice(newIndex, 0, moved);

    reorderPages(coverPage ? [coverPage, ...updatedContent] : updatedContent);
  };

  const handleConfirmDelete = () => {
    if (pageToDelete !== null) {
      deletePage(pageToDelete);
      setPageToDelete(null);
    }
  };

  return (
    <>
      <Popover open={open} onOpenChange={onOpenChange}>
        {trigger && <PopoverTrigger asChild>{trigger}</PopoverTrigger>}
        <PopoverContent side={side} align={align} className="w-80 p-4">
          <PopoverHeader>
            <PopoverTitle>Gestión de Páginas</PopoverTitle>
            <PopoverDescription className="text-xs text-muted-foreground text-balance">
              Arrastra para reordenar o selecciona una página.
            </PopoverDescription>
          </PopoverHeader>

          <div className="flex max-h-64 flex-col gap-2 overflow-y-auto pt-2">
            {coverPage && (
              <CoverPageItem
                page={coverPage}
                isActive={currentPageIndex === coverIndex}
                onSelect={() => setCurrentPageIndex(coverIndex)}
              />
            )}

            {contentPages.length > 0 && (
              <DragDropProvider onDragEnd={handleDragEnd}>
                <div className="flex flex-col gap-2">
                  {contentPages.map((page, contentIndex) => {
                    const actualIndex = pages.indexOf(page);
                    return (
                      <PageItem
                        key={page.id}
                        page={page}
                        index={contentIndex}
                        displayNumber={contentIndex + 1}
                        isActive={actualIndex === currentPageIndex}
                        canDelete={true}
                        onSelect={() => setCurrentPageIndex(actualIndex)}
                        onRequestDelete={() => setPageToDelete(page.id)}
                      />
                    );
                  })}
                </div>
              </DragDropProvider>
            )}
          </div>
        </PopoverContent>
      </Popover>

      <ConfirmDeleted
        open={pageToDelete !== null}
        onOpenChange={(isOpen) => !isOpen && setPageToDelete(null)}
        onDelete={handleConfirmDelete}
        title="¿Estás seguro que quieres eliminar la página?"
        description="Esta acción no se puede deshacer. Se eliminarán las fotos contenidas en esta página."
      />
    </>
  );
}
