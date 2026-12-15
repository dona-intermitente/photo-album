import { cn } from "cn";
import { COVER_TYPOGRAPHY_OPTIONS, DEFAULT_ALBUM_COVER, MAX_FILES } from "@/lib/constants";
import { getPageBackgroundStyle } from "@/lib/page-background";
import type { Page, Photo } from "@/types/photo-album";
import Image from "next/image";

interface AlbumPdfPageProps {
  page: Page;
}

function distributePhotosInColumns(photos: Photo[]): Photo[][] {
  const columnCount = photos.length > 2 ? Math.ceil(photos.length / 2) : photos.length;
  const columns = Array.from({ length: Math.max(columnCount, 1) }, () => [] as Photo[]);

  photos.forEach((photo, index) => {
    columns[index % columns.length].push(photo);
  });

  return columns;
}

function AlbumPdfCover({ page }: { page: Page }) {
  const { isDark, style } = getPageBackgroundStyle(page.backgroundColor);

  const cover = {
    ...DEFAULT_ALBUM_COVER,
    ...page.cover,
  };

  const typographyClassName =
    COVER_TYPOGRAPHY_OPTIONS[cover.typographyStyle]?.className ??
    COVER_TYPOGRAPHY_OPTIONS[DEFAULT_ALBUM_COVER.typographyStyle].className;

  const typographyColor = cover.typographyColor || (isDark ? "#ffffff" : undefined);

  return (
    <div
      style={style}
      className={cn(
        "bg-background flex h-full w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-md p-6",
        isDark ? "text-white/90" : "text-foreground",
      )}
    >
      <div className="relative flex max-h-1/2 min-h-0 w-full max-w-1/2 flex-1 flex-col items-center justify-center overflow-hidden rounded-md shadow-sm">
        {cover.photo ? (
          <Image
            src={cover.photo.url}
            alt={cover.title || "Foto de portada"}
            className="h-full w-full object-cover"
            fill
          />
        ) : null}
      </div>

      <div
        className={cn("w-full max-w-lg shrink-0 space-y-1 text-center", typographyClassName)}
        style={{ color: typographyColor }}
      >
        <h1 className="line-clamp-2 text-3xl font-bold tracking-tight wrap-words">
          {cover.title ? cover.title : <span className="opacity-40">Sin título</span>}
        </h1>
        {cover.subtitle ? (
          <p className="line-clamp-2 text-base opacity-80 wrap-words">{cover.subtitle}</p>
        ) : null}
      </div>
    </div>
  );
}

function AlbumPdfContentPage({ page }: { page: Page }) {
  const { isDark, style } = getPageBackgroundStyle(page.backgroundColor);
  const photos = page.photos.slice(0, MAX_FILES);
  const columnCount = photos.length > 2 ? Math.ceil(photos.length / 2) : photos.length;
  const columns = distributePhotosInColumns(photos);
  const dotFill = isDark ? "%23ffffff" : "%230a0a0a";
  const dotOpacity = isDark ? "0.5" : "0.35";
  const dotsStyle = {
    ...style,
    backgroundColor: style.backgroundColor ?? "#f5f5f5",
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='22' height='22'%3E%3Ccircle cx='11' cy='11' r='1' fill='${dotFill}' fill-opacity='${dotOpacity}'/%3E%3C/svg%3E")`,
    backgroundSize: "22px 22px",
  };

  return (
    <div
      style={dotsStyle}
      className={cn(
        "flex h-full w-full items-center justify-center rounded-md",
        isDark ? "text-white/80" : "text-muted-foreground",
      )}
    >
      {photos.length > 0 ? (
        <div className="flex h-full w-full gap-2 p-6">
          {columns.map((columnPhotos, columnIndex) => (
            <div
              key={`column-${columnIndex}`}
              className="flex h-full w-full flex-col gap-2 overflow-hidden"
            >
              {columnPhotos.map((photo, photoIndex) => {
                const originalIndex = photoIndex * columnCount + columnIndex;
                return (
                  <div
                    key={photo.id}
                    className="relative flex h-full min-h-0 w-full overflow-hidden"
                  >
                    <Image
                      fill
                      src={photo.url}
                      alt={photo.id}
                      className={cn(
                        "max-h-full w-fit! h-fit! cursor-pointer object-contain rounded-md self-center",
                        photos.length === 1
                          ? "justify-self-center"
                          : originalIndex % 2 === 0 && "justify-self-end",
                      )}
                    />
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function AlbumPdfPage({ page }: AlbumPdfPageProps) {
  return (
    <div
      className="overflow-hidden bg-white"
      style={{ width: "1280px", height: "720px" }}
      data-pdf-page={page.id}
    >
      {page.isCover ? <AlbumPdfCover page={page} /> : <AlbumPdfContentPage page={page} />}
    </div>
  );
}
