"use client";

import { useId } from "react";
import { ImagePlusIcon, RotateCcw, Trash2 } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { COVER_TYPOGRAPHY_OPTIONS, DEFAULT_ALBUM_COVER } from "@/lib/constants";
import { getPageBackgroundStyle } from "@/lib/page-background";
import { useAlbumPhotoStore } from "@/store/use-album-photo-store";
import { CoverTypographyStyle } from "@/types/photo-album";
import { useCoverPhotoUpload } from "./use-cover-photo-upload";

interface CoverEditorProps {
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
}

export function CoverEditor({
  trigger,
  open,
  onOpenChange,
  side = "right",
  align = "start",
}: CoverEditorProps) {
  const titleId = useId();
  const subtitleId = useId();
  const photoInputId = useId();
  const fontStyleId = useId();
  const colorInputId = useId();
  const {
    inputRef: fileInputRef,
    openFilePicker,
    handleFileChange,
  } = useCoverPhotoUpload("cover-editor-invalid-file-type");

  const coverPage = useAlbumPhotoStore(
    (state) => state.pages.find((page) => page.isCover) ?? state.pages[0],
  );
  const updateCover = useAlbumPhotoStore((state) => state.updateCover);
  const setCurrentPageIndex = useAlbumPhotoStore((state) => state.setCurrentPageIndex);

  const cover = {
    ...DEFAULT_ALBUM_COVER,
    ...coverPage?.cover,
  };

  const { isDark } = getPageBackgroundStyle(coverPage?.backgroundColor);
  const fallbackPickerColor = isDark ? "#ffffff" : "#171717";

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setCurrentPageIndex(0);
    }
    onOpenChange?.(nextOpen);
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      {trigger && <PopoverTrigger asChild>{trigger}</PopoverTrigger>}
      <PopoverContent side={side} align={align} className="w-80 p-4">
        <PopoverHeader>
          <PopoverTitle>Portada del Álbum</PopoverTitle>
          <PopoverDescription className="text-xs text-muted-foreground text-balance">
            Personaliza el título, subtítulo, foto y tipografía de la portada.
          </PopoverDescription>
        </PopoverHeader>

        <div className="space-y-3.5 pt-2">
          <div className="space-y-1.5">
            <Label htmlFor={titleId} className="text-xs font-medium">
              Título
            </Label>
            <Input
              id={titleId}
              value={cover.title}
              onChange={(e) => updateCover({ title: e.target.value })}
              placeholder={DEFAULT_ALBUM_COVER.title}
              className="h-8 text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={subtitleId} className="text-xs font-medium">
              Subtítulo
            </Label>
            <Input
              id={subtitleId}
              value={cover.subtitle}
              onChange={(e) => updateCover({ subtitle: e.target.value })}
              placeholder={DEFAULT_ALBUM_COVER.subtitle}
              className="h-8 text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={photoInputId} className="text-xs font-medium">
              Foto de portada
            </Label>
            <input
              ref={fileInputRef}
              id={photoInputId}
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              className="hidden"
              onChange={handleFileChange}
            />
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="flex-1 text-xs"
                onClick={openFilePicker}
              >
                <ImagePlusIcon className="size-3.5" />
                {cover.photo ? "Cambiar foto" : "Subir foto"}
              </Button>
              {cover.photo && (
                <Button
                  type="button"
                  variant="destructive"
                  size="icon-sm"
                  aria-label="Eliminar foto de portada"
                  onClick={() => updateCover({ photo: undefined })}
                >
                  <Trash2 className="size-3.5" />
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor={fontStyleId} className="text-xs font-medium">
              Estilo de tipografía
            </Label>
            <Select
              value={cover.typographyStyle}
              onValueChange={(value) =>
                updateCover({ typographyStyle: value as CoverTypographyStyle })
              }
            >
              <SelectTrigger id={fontStyleId} size="sm" className="w-full text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(COVER_TYPOGRAPHY_OPTIONS).map(([value, option]) => (
                  <SelectItem key={value} value={value} className={option.className}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between gap-3 pt-0.5">
            <Label htmlFor={colorInputId} className="cursor-pointer text-xs font-medium">
              Color de tipografía
            </Label>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs uppercase text-muted-foreground">
                {cover.typographyColor || "Por defecto"}
              </span>
              <input
                id={colorInputId}
                type="color"
                value={cover.typographyColor || fallbackPickerColor}
                onChange={(e) => updateCover({ typographyColor: e.target.value })}
                className="size-7 cursor-pointer rounded border border-border bg-transparent p-0.5"
              />
              <Button
                type="button"
                variant="outline"
                size="icon-xs"
                disabled={!cover.typographyColor}
                aria-label="Restablecer color de tipografía"
                onClick={() => updateCover({ typographyColor: undefined })}
              >
                <RotateCcw className="size-3" />
              </Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
