"use client";

import { useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useAlbumPhotoStore } from "@/store/use-album-photo-store";

interface NewAlbumDialogProps {
  trigger: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function NewAlbumDialog({
  trigger,
  open: controlledOpen,
  onOpenChange,
}: NewAlbumDialogProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const resetAlbum = useAlbumPhotoStore((state) => state.resetAlbum);
  const open = controlledOpen ?? uncontrolledOpen;

  const handleOpenChange = (nextOpen: boolean) => {
    if (isResetting) {
      return;
    }
    if (controlledOpen === undefined) {
      setUncontrolledOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
  };

  const handleConfirm = async () => {
    if (isResetting) {
      return;
    }

    setIsResetting(true);
    try {
      await resetAlbum();
      handleOpenChange(false);
      toast.success("Álbum reiniciado. Ya puedes empezar uno nuevo.");
    } catch (error) {
      console.error("Error resetting album storage:", error);
      toast.error("No se pudo eliminar el almacenamiento del álbum. Inténtalo de nuevo.");
    } finally {
      setIsResetting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogTrigger asChild>{trigger}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Iniciar un álbum nuevo?</AlertDialogTitle>
          <AlertDialogDescription>
            Esta acción es irreversible. Se eliminarán todas las fotos, páginas, colores y la
            portada personalizada guardados en este navegador.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isResetting}>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            disabled={isResetting}
            onClick={(event) => {
              event.preventDefault();
              void handleConfirm();
            }}
          >
            {isResetting ? "Eliminando..." : "Iniciar álbum nuevo"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
