"use client";

import { Button } from "@/components/ui/button";
import { ImagePlusIcon, PencilIcon, PlusIcon, TrashIcon } from "lucide-react";
import { Card, CardContent, CardFooter } from "../ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "../ui/carousel";
import { TapeIcon } from "../icons/tape-icon";
import { useEffect, useState } from "react";
import { type CarouselApi } from "../ui/carousel";
import { ImageDropZone } from "./image-drop-zone";
import { toast } from "sonner";
import { useDropzone } from "react-dropzone";
import { ACCEPTED_FILE_TYPES, MAX_FILES } from "@/lib/constants";
import { readImageAsPhoto } from "@/lib/read-image-file";
import { useAlbumPhotoStore } from "@/store/use-album-photo-store";
import { ToastRejections } from "./toast-rejections";
import { ConfirmDeleted } from "./confirm-deleted";
import { AlbumCover } from "./album-cover";
import { CoverEditor } from "./cover-editor";
import { useCoverPhotoUpload } from "./use-cover-photo-upload";
import { useAppFlowStore } from "@/store/use-app-flow-store";

export function ScrapbookBinder() {
  const [api, setApi] = useState<CarouselApi>();
  const [openConfirmDeleted, setOpenConfirmDeleted] = useState(false);

  const {
    pages,
    currentPageIndex,
    selectedPhotos,
    addPage,
    addPhotosToCurrentPage,
    deleteSelectedPhotos,
    setCurrentPageIndex,
    updateCover,
  } = useAlbumPhotoStore();
  const phase = useAppFlowStore((state) => state.phase);
  const activeModal = useAppFlowStore((state) => state.activeModal);
  const openModal = useAppFlowStore((state) => state.openModal);
  const closeModal = useAppFlowStore((state) => state.closeModal);
  const isPlatformActive = phase === "PLATFORM_ACTIVE" || phase === "MODAL_OPEN";

  const {
    inputRef: coverPhotoInputRef,
    openFilePicker: openCoverPhotoPicker,
    handleFileChange: handleCoverPhotoChange,
  } = useCoverPhotoUpload("cover-binder-invalid-file-type");

  const currentPage = pages[currentPageIndex];
  const isCoverPage = Boolean(currentPage?.isCover);
  const currentPhotosAmount = currentPage?.photos.length ?? 0;
  const hasCoverPhoto = Boolean(currentPage?.cover?.photo);

  const handlePlus = () => {
    if (!api) return;
    addPage();
    const scrollOnce = () => {
      api.scrollTo(pages.length);
      api.off("reInit", scrollOnce);
    };
    api.on("reInit", scrollOnce);
  };

  const onDropHandler = (acceptedFiles: File[]) => {
    let files = acceptedFiles;
    if (currentPhotosAmount + acceptedFiles.length > MAX_FILES) {
      files = acceptedFiles.splice(0, MAX_FILES - currentPhotosAmount);
      toast.warning(
        "Error al cargar",
        ToastRejections({
          id: "too-many-files",
          files: acceptedFiles,
          message: `Solo se permiten ${MAX_FILES} imágenes por página`,
        }),
      );
    }

    files.forEach((file) => {
      readImageAsPhoto(file)
        .then((photo) => {
          addPhotosToCurrentPage([photo]);
        })
        .catch(() => {
          toast.error("Error al cargar la imagen");
        });
    });
  };

  const dropzone = useDropzone({
    onDrop: onDropHandler,
    accept: ACCEPTED_FILE_TYPES,
    maxFiles: MAX_FILES,
    noDrag: isCoverPage || Boolean(currentPhotosAmount),
    noClick: isCoverPage || Boolean(currentPhotosAmount),
  });

  const { fileRejections, open } = dropzone;

  useEffect(() => {
    if (fileRejections.length > 0) {
      const tooMany = fileRejections.filter(({ errors }) =>
        errors.some(({ code }) => code === "too-many-files"),
      );
      const invalidType = fileRejections.filter(({ errors }) =>
        errors.some(({ code }) => code === "file-invalid-type"),
      );

      if (tooMany.length > 0)
        toast.warning(
          "Error al cargar",
          ToastRejections({
            id: "too-many-files",
            files: tooMany.map(({ file }) => file),
            message: `Solo se permiten ${MAX_FILES} imágenes por página`,
          }),
        );

      if (invalidType.length > 0)
        toast.error(
          "Error al cargar",
          ToastRejections({
            id: "invalid-file-type",
            files: invalidType.map(({ file }) => file),
            message: "Solo se permiten archivos tipo imagen",
          }),
        );
    }
  }, [fileRejections]);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => {
      const snapIndex = api.selectedScrollSnap();
      if (snapIndex !== currentPageIndex) {
        setCurrentPageIndex(snapIndex);
      }
    };

    api.on("select", onSelect);
    return () => {
      api.off("select", onSelect);
    };
  }, [api, currentPageIndex, setCurrentPageIndex]);

  useEffect(() => {
    if (!api) return;
    if (api.selectedScrollSnap() !== currentPageIndex) {
      api.scrollTo(currentPageIndex);
    }
  }, [api, currentPageIndex]);

  return (
    <>
      <Card className="relative shadow-sticker h-full bg-dots pt-10">
        <CardContent className="px-24 h-full min-h-0 justify-center gap-4">
          <Carousel className="rounded-lg border max-h-full w-full aspect-video" setApi={setApi}>
            <CarouselContent className="h-full">
              {pages.map((page) => (
                <CarouselItem key={page.id}>
                  {page.isCover ? (
                    <AlbumCover page={page} />
                  ) : (
                    <ImageDropZone
                      {...dropzone}
                      photos={page.photos}
                      backgroundColor={page.backgroundColor}
                    />
                  )}
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious disabled={currentPageIndex === 0 || Boolean(selectedPhotos.length)} />
            {currentPageIndex === pages.length - 1 ? (
              <Button
                data-slot="carousel-plus"
                variant="outline"
                size="icon-sm"
                className="absolute touch-manipulation inset-y-0 -right-12 my-auto"
                onClick={handlePlus}
                disabled={(!isCoverPage && !currentPhotosAmount) || Boolean(selectedPhotos.length)}
              >
                <PlusIcon />
                <span className="sr-only">Plus slide</span>
              </Button>
            ) : (
              <CarouselNext disabled={Boolean(selectedPhotos.length)} />
            )}
            <TapeIcon className="w-24 absolute -top-5 -right-10 -rotate-170 text-accent/50 stroke-1 stroke-primary" />
            <TapeIcon className="w-24 absolute -bottom-5 -left-10 rotate-12 text-accent/50 stroke-1 stroke-primary" />
          </Carousel>

          <CardFooter className="justify-center gap-4">
            {isCoverPage ? (
              <>
                <CoverEditor
                  side="top"
                  align="center"
                  open={activeModal === "coverEditor"}
                  onOpenChange={(open) =>
                    open ? openModal("coverEditor") : closeModal("coverEditor")
                  }
                  trigger={
                    <Button size="icon" aria-label="Editar portada" disabled={!isPlatformActive}>
                      <PencilIcon />
                    </Button>
                  }
                />
                <input
                  ref={coverPhotoInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/jpg"
                  className="hidden"
                  onChange={handleCoverPhotoChange}
                />
                <Button
                  size="icon"
                  aria-label={hasCoverPhoto ? "Cambiar foto de portada" : "Agregar foto de portada"}
                  onClick={openCoverPhotoPicker}
                >
                  <ImagePlusIcon />
                </Button>
                <Button
                  disabled={!hasCoverPhoto}
                  variant="destructive"
                  size="icon"
                  aria-label="Eliminar foto de portada"
                  onClick={() => setOpenConfirmDeleted(true)}
                >
                  <TrashIcon />
                </Button>
              </>
            ) : (
              <>
                <Button
                  disabled={currentPhotosAmount === MAX_FILES || Boolean(selectedPhotos.length)}
                  size="icon"
                  aria-label="Add image"
                  onClick={open}
                >
                  <ImagePlusIcon />
                </Button>
                <Button
                  disabled={!selectedPhotos.length}
                  variant="destructive"
                  size="icon"
                  aria-label="Remove selected images"
                  onClick={() => setOpenConfirmDeleted(true)}
                >
                  <TrashIcon />
                </Button>
              </>
            )}
          </CardFooter>
        </CardContent>
      </Card>

      <ConfirmDeleted
        open={openConfirmDeleted}
        onOpenChange={setOpenConfirmDeleted}
        onDelete={isCoverPage ? () => updateCover({ photo: undefined }) : deleteSelectedPhotos}
        title={
          isCoverPage
            ? "¿Estás seguro que quieres eliminar la foto de portada?"
            : "¿Estás seguro que quieres eliminar la/las foto/s?"
        }
        description={
          isCoverPage
            ? "Esta acción no se puede deshacer. Esto eliminará la foto actual de la portada."
            : "Esta acción no se puede deshacer. Esto eliminará permanentemente la foto de la página."
        }
      />
    </>
  );
}
