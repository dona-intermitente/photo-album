"use client";

import { useId, useState } from "react";
import { CopyCheck, RotateCcw } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { useAlbumPhotoStore } from "@/store/use-album-photo-store";

interface GlobalStylesProps {
  trigger: React.ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function GlobalStyles({
  trigger,
  side = "right",
  align = "start",
  open,
  onOpenChange,
}: GlobalStylesProps) {
  const colorInputId = useId();
  const applyAllId = useId();

  const [applyToAll, setApplyToAll] = useState(false);

  const currentPageIndex = useAlbumPhotoStore((state) => state.currentPageIndex);
  const currentPage = useAlbumPhotoStore((state) => state.pages[state.currentPageIndex]);
  const pagesCount = useAlbumPhotoStore((state) => state.pages.length);

  const setPageBackgroundColor = useAlbumPhotoStore((state) => state.setPageBackgroundColor);
  const setAllPagesBackgroundColor = useAlbumPhotoStore(
    (state) => state.setAllPagesBackgroundColor,
  );
  const resetAllPagesBackgroundColor = useAlbumPhotoStore(
    (state) => state.resetAllPagesBackgroundColor,
  );

  const currentColor = currentPage?.backgroundColor || "#f5f5f5";
  const hasCustomColor = Boolean(currentPage?.backgroundColor);

  const handleColorChange = (color: string) => {
    if (applyToAll) {
      setAllPagesBackgroundColor(color);
    } else {
      setPageBackgroundColor(currentPageIndex, color);
    }
  };

  const handleApplyToAllChange = (checked: boolean) => {
    setApplyToAll(checked);
    if (checked && hasCustomColor) {
      setAllPagesBackgroundColor(currentColor);
    }
  };

  const handleReset = () => {
    if (applyToAll) {
      resetAllPagesBackgroundColor();
    } else {
      setPageBackgroundColor(currentPageIndex, undefined);
    }
  };

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>{trigger}</PopoverTrigger>
      <PopoverContent side={side} align={align} className="w-80 p-4">
        <PopoverHeader>
          <PopoverTitle>Color de Página</PopoverTitle>
          <PopoverDescription className="text-xs text-muted-foreground text-balance">
            Personaliza el color del fondo.
          </PopoverDescription>
        </PopoverHeader>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor={colorInputId} className="cursor-pointer text-xs font-medium">
              Color de fondo
            </Label>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs uppercase text-muted-foreground">
                {hasCustomColor ? currentColor : "Por defecto"}
              </span>
              <input
                id={colorInputId}
                type="color"
                value={currentColor}
                onChange={(e) => handleColorChange(e.target.value)}
                className="size-7 cursor-pointer rounded border border-border bg-transparent p-0.5 disabled:cursor-not-allowed disabled:opacity-40"
              />
            </div>
          </div>

          <div className="rounded-md border border-border/60 p-2.5 bg-muted/20 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <Label
                htmlFor={applyAllId}
                className="cursor-pointer text-xs font-medium flex items-center gap-1.5"
              >
                <CopyCheck className="size-3.5 text-muted-foreground" />
                Aplicar a todas las páginas
              </Label>
              <Switch
                id={applyAllId}
                checked={applyToAll}
                onCheckedChange={handleApplyToAllChange}
              />
            </div>
            <p className="text-xs text-muted-foreground leading-tight">
              Los cambios afectarán a las {pagesCount} páginas del álbum.
            </p>
          </div>

          <div className="pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleReset}
              className="w-full text-xs flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="size-3.5" />
              {applyToAll ? "Restablecer todas las páginas" : "Restablecer página actual"}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
