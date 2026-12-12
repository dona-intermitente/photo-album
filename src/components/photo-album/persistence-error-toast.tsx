"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { subscribeToPersistenceIssues } from "@/store/use-album-photo-store";

const QUOTA_ERROR_MESSAGE =
  "No se pudo guardar el álbum: el almacenamiento del navegador está lleno. Elimina fotos o páginas para liberar espacio.";
const WRITE_ERROR_MESSAGE =
  "No se pudo guardar el álbum. Revisa el almacenamiento del navegador: los últimos cambios podrían perderse al recargar.";
const READ_ERROR_MESSAGE = "No se pudo restaurar el álbum guardado. Se inició con un álbum vacío.";

export function PersistenceErrorToast() {
  useEffect(() => {
    return subscribeToPersistenceIssues((issue) => {
      if (issue.kind === "read") {
        toast.error(READ_ERROR_MESSAGE, { id: "persistence-read-error" });
        return;
      }

      toast.error(issue.isQuotaError ? QUOTA_ERROR_MESSAGE : WRITE_ERROR_MESSAGE, {
        id: "persistence-write-error",
      });
    });
  }, []);

  return null;
}
