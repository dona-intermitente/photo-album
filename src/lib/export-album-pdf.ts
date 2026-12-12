import { createElement } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import html2canvas from "html2canvas-pro";
import { jsPDF } from "jspdf";
import { AlbumPdfPage } from "@/components/photo-album/album-pdf-page";
import { DEFAULT_ALBUM_COVER } from "@/lib/constants";
import type { Page } from "@/types/photo-album";

const PAGE_WIDTH = 1280;
const PAGE_HEIGHT = 720;

function sanitizeFileName(title: string | undefined): string {
  const normalized = (title ?? "")
    .trim()
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[. ]+$/g, "");

  return normalized.length > 0 ? `${normalized}.pdf` : "album.pdf";
}

function waitNextFrame(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

async function waitForImages(container: HTMLElement): Promise<void> {
  const images = Array.from(container.querySelectorAll("img"));

  await Promise.all(
    images.map(async (image) => {
      if (image.complete && image.naturalWidth > 0) {
        if ("decode" in image) {
          try {
            await image.decode();
          } catch {
            // Already loaded images can throw on decode in some browsers; keep going.
          }
        }
        return;
      }

      if (image.complete && image.naturalWidth === 0) {
        throw new Error(
          `No se pudo cargar la imagen para exportar: ${image.alt || image.src.slice(0, 48)}`,
        );
      }

      if ("decode" in image) {
        try {
          await image.decode();
          return;
        } catch {
          // Fall back to load/error events below.
        }
      }

      if (!image.complete) {
        await new Promise<void>((resolve, reject) => {
          const handleLoad = () => {
            cleanup();
            resolve();
          };
          const handleError = () => {
            cleanup();
            reject(
              new Error(
                `No se pudo cargar la imagen para exportar: ${image.alt || image.src.slice(0, 48)}`,
              ),
            );
          };
          const cleanup = () => {
            image.removeEventListener("load", handleLoad);
            image.removeEventListener("error", handleError);
          };

          image.addEventListener("load", handleLoad, { once: true });
          image.addEventListener("error", handleError, { once: true });
        });
      }

      if (!image.naturalWidth) {
        throw new Error(
          `La imagen exportada no tiene dimensiones válidas: ${image.alt || "sin nombre"}`,
        );
      }
    }),
  );
}

export async function exportAlbumToPdf(pages: Page[]): Promise<void> {
  if (pages.length === 0) {
    throw new Error("No hay páginas para exportar.");
  }

  await document.fonts.ready;

  const container = document.createElement("div");
  container.style.position = "fixed";
  container.style.left = "-10000px";
  container.style.top = "0";
  container.style.width = `${PAGE_WIDTH}px`;
  container.style.height = `${PAGE_HEIGHT}px`;
  container.style.zIndex = "-9999";
  container.style.pointerEvents = "none";
  container.style.overflow = "hidden";
  container.setAttribute("aria-hidden", "true");

  document.body.appendChild(container);

  const pdf = new jsPDF({
    orientation: "landscape",
    unit: "px",
    format: [PAGE_WIDTH, PAGE_HEIGHT],
    hotfixes: ["px_scaling"],
  });

  const coverTitle = pages.find((page) => page.isCover)?.cover?.title ?? DEFAULT_ALBUM_COVER.title;
  const fileName = sanitizeFileName(coverTitle);

  try {
    for (let index = 0; index < pages.length; index += 1) {
      const page = pages[index];
      const root = createRoot(container);

      try {
        flushSync(() => {
          root.render(createElement(AlbumPdfPage, { page }));
        });
        await waitNextFrame();
        await waitNextFrame();
        await waitForImages(container);
        await waitNextFrame();

        const canvas = await html2canvas(container, {
          scale: 2,
          useCORS: true,
          backgroundColor: "#ffffff",
          width: PAGE_WIDTH,
          height: PAGE_HEIGHT,
          windowWidth: PAGE_WIDTH,
          windowHeight: PAGE_HEIGHT,
        });

        const imageData = canvas.toDataURL("image/jpeg", 0.95);

        if (index > 0) {
          pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT], "landscape");
        }

        pdf.addImage(imageData, "JPEG", 0, 0, PAGE_WIDTH, PAGE_HEIGHT, undefined, "FAST");
      } finally {
        root.unmount();
      }
    }

    pdf.save(fileName);
  } finally {
    container.remove();
  }
}
