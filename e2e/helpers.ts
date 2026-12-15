import { readFile } from "node:fs/promises";
import { deflateSync } from "node:zlib";
import { expect, type Locator, type Page } from "@playwright/test";
import { PDFDocument } from "pdf-lib";

export const SPLASH_LABELS = [
  "Celebrando la vida",
  "Capturando momentos",
  "Guardar recuerdos",
] as const;

export const DOCK_SELECTOR = 'aside[aria-label="Herramientas de edición"]';

export const STORAGE_DB = "keyval-store";
export const STORAGE_STORE = "keyval";
export const STORAGE_KEY = "album-photo-storage";

const ITEM_SELECTOR = '[data-slot="carousel-item"]';
const POPOVER_SELECTOR = '[data-slot="popover-content"]';
const TOAST_SELECTOR = "[data-sonner-toast]";

export interface PersistedPhoto {
  id: string;
  url: string;
}

export interface PersistedCover {
  title: string;
  subtitle?: string;
  typographyStyle: string;
  typographyColor?: string;
  photo?: PersistedPhoto;
}

export interface PersistedPage {
  id: number;
  photos: PersistedPhoto[];
  backgroundColor?: string;
  isCover?: boolean;
  cover?: PersistedCover;
}

export interface PersistedAlbum {
  pages: PersistedPage[];
  currentPageIndex: number;
}

export interface UploadFile {
  name: string;
  mimeType: string;
  buffer: Buffer;
}

/* ------------------------------ PNG fixtures ------------------------------ */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1) {
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    }
    table[index] = value >>> 0;
  }
  return table;
})();

function crc32(buffer: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body), 0);
  return Buffer.concat([length, body, crc]);
}

function parseHexColor(hex: string): [number, number, number] {
  const normalized = hex.replace("#", "");
  const expanded =
    normalized.length === 3
      ? normalized
          .split("")
          .map((character) => character + character)
          .join("")
      : normalized;

  return [
    parseInt(expanded.slice(0, 2), 16),
    parseInt(expanded.slice(2, 4), 16),
    parseInt(expanded.slice(4, 6), 16),
  ];
}

/**
 * Builds a valid, decodable PNG (8-bit truecolor, no interlace) filled with a
 * solid color. `zlib.deflateSync` keeps it dependency-free.
 */
export function makePng(color = "#3366ff", size = 64): Buffer {
  const [red, green, blue] = parseHexColor(color);
  const rowLength = size * 3 + 1;
  const raw = Buffer.alloc(rowLength * size);

  for (let y = 0; y < size; y += 1) {
    const rowOffset = y * rowLength;
    raw[rowOffset] = 0;

    for (let x = 0; x < size; x += 1) {
      const pixelOffset = rowOffset + 1 + x * 3;
      raw[pixelOffset] = red;
      raw[pixelOffset + 1] = green;
      raw[pixelOffset + 2] = blue;
    }
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 2;
  header[10] = 0;
  header[11] = 0;
  header[12] = 0;

  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk("IHDR", header),
    pngChunk("IDAT", deflateSync(raw)),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

export function pngFile(name: string, color = "#3366ff", size = 64): UploadFile {
  return { name, mimeType: "image/png", buffer: makePng(color, size) };
}

/* -------------------------------- Navigation ------------------------------- */

export async function waitForPlatform(page: Page): Promise<void> {
  await expect(page.locator(DOCK_SELECTOR)).toBeVisible({ timeout: 30_000 });
}

export async function gotoPlatform(page: Page): Promise<void> {
  await page.goto("/");
  await waitForPlatform(page);
}

/* ------------------------------- Carousel UI ------------------------------ */

export function carouselItems(page: Page): Locator {
  return page.locator(ITEM_SELECTOR);
}

export function pageItem(page: Page, pageIndex: number): Locator {
  return carouselItems(page).nth(pageIndex);
}

export function contentPageItem(page: Page, contentIndex: number): Locator {
  return pageItem(page, contentIndex + 1);
}

/** Root surface of a page (cover or content) inside its carousel item. */
export function pageSurface(page: Page, pageIndex: number): Locator {
  return page.locator(`${ITEM_SELECTOR} > div`).nth(pageIndex);
}

export function pageFileInput(page: Page, contentIndex: number): Locator {
  return contentPageItem(page, contentIndex).locator('input[type="file"]');
}

export function coverRoot(page: Page): Locator {
  return pageItem(page, 0);
}

export function coverHeading(page: Page): Locator {
  return coverRoot(page).getByRole("heading", { level: 1 });
}

/**
 * Adds a content page through the `carousel-plus` control and returns the
 * content index (0-based, cover excluded) of the freshly created page.
 */
export async function addContentPage(page: Page): Promise<number> {
  const previousCount = await carouselItems(page).count();
  const plus = page.locator('[data-slot="carousel-plus"]');

  await expect(plus).toBeVisible();
  await expect(plus).toBeEnabled();
  await plus.click();

  await expect(carouselItems(page)).toHaveCount(previousCount + 1);
  await expect(page.getByRole("button", { name: "Add image", exact: true })).toBeVisible();

  return previousCount - 1;
}

export async function uploadPhotos(
  page: Page,
  contentIndex: number,
  files: UploadFile[],
): Promise<void> {
  await pageFileInput(page, contentIndex).setInputFiles(files);
}

export async function uploadCoverPhoto(page: Page, file: UploadFile): Promise<void> {
  await page.locator('[data-slot="card-footer"] input[type="file"]').setInputFiles(file);
}

/* ------------------------------ Popovers/forms ----------------------------- */

export function popovers(page: Page): Locator {
  return page.locator(POPOVER_SELECTOR);
}

export function coverEditorPopover(page: Page): Locator {
  return popovers(page).filter({ hasText: "Personaliza el título, subtítulo, foto y tipografía" });
}

export function stylesPopover(page: Page): Locator {
  return popovers(page).filter({ hasText: "Personaliza el color del fondo" });
}

export function pageManagerPopover(page: Page): Locator {
  return popovers(page).filter({ hasText: "Arrastra para reordenar o selecciona una página" });
}

export async function openCoverEditor(page: Page): Promise<Locator> {
  await page.getByRole("button", { name: "Editar portada", exact: true }).click();
  const popover = coverEditorPopover(page);
  await expect(popover).toBeVisible();
  return popover;
}

export async function openStyles(page: Page): Promise<Locator> {
  await page.getByRole("button", { name: "Paleta y estilos", exact: true }).click();
  const popover = stylesPopover(page);
  await expect(popover).toBeVisible();
  return popover;
}

export async function openPageManager(page: Page): Promise<Locator> {
  await page.getByRole("button", { name: "Capas y páginas", exact: true }).click();
  const popover = pageManagerPopover(page);
  await expect(popover).toBeVisible();
  return popover;
}

/**
 * Sets an `<input type="color">` value the way a user would, bypassing React's
 * value tracker so `onChange` actually fires.
 */
export async function setColorInput(input: Locator, value: string): Promise<void> {
  await input.evaluate((element, nextValue) => {
    const nativeSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set;
    nativeSetter?.call(element, nextValue);
    element.dispatchEvent(new Event("input", { bubbles: true }));
    element.dispatchEvent(new Event("change", { bubbles: true }));
  }, value);
}

/* --------------------------------- Toasts --------------------------------- */

export function toasts(page: Page): Locator {
  return page.locator(TOAST_SELECTOR);
}

export async function toastWithText(page: Page, text: string): Promise<Locator> {
  const toast = toasts(page).filter({ hasText: text });
  await expect(toast).toBeVisible();
  return toast;
}

export async function dismissToasts(page: Page): Promise<void> {
  const all = toasts(page);
  const count = await all.count();

  for (let index = 0; index < count; index += 1) {
    const accept = all.nth(index).getByRole("button", { name: "Aceptar", exact: true });
    if (await accept.count()) {
      await accept.first().click();
    }
  }

  await expect(all).toHaveCount(0);
}

/* ------------------------------- Persistence ------------------------------ */

export async function readPersistedAlbum(page: Page): Promise<PersistedAlbum | null> {
  const result = await page.evaluate(
    async ({ dbName, storeName, storageKey }) => {
      const databases = await indexedDB.databases();
      if (!databases.some((database) => database.name === dbName)) return null;

      const db = await new Promise<IDBDatabase | null>((resolve) => {
        const request = indexedDB.open(dbName);
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => resolve(null);
        request.onblocked = () => resolve(null);
      });

      if (!db) return null;

      try {
        if (!db.objectStoreNames.contains(storeName)) return null;

        const raw = await new Promise<unknown>((resolve) => {
          const transaction = db.transaction(storeName, "readonly");
          const request = transaction.objectStore(storeName).get(storageKey);
          request.onsuccess = () => resolve(request.result);
          request.onerror = () => resolve(null);
        });

        if (typeof raw !== "string") return null;
        return JSON.parse(raw) as { state?: unknown; pages?: unknown };
      } finally {
        db.close();
      }
    },
    { dbName: STORAGE_DB, storeName: STORAGE_STORE, storageKey: STORAGE_KEY },
  );

  if (!result) return null;

  // zustand persist serializes `{ state, version }`; tolerate both shapes.
  const state = (result as { state?: PersistedAlbum }).state ?? (result as PersistedAlbum);
  return state?.pages ? state : null;
}

/**
 * Polls IndexedDB until `predicate` passes (covers the 300 ms write debounce)
 * and returns the matching snapshot.
 */
export async function expectPersistedAlbum(
  page: Page,
  predicate: (album: PersistedAlbum) => boolean,
  message = "album state was not persisted",
): Promise<PersistedAlbum> {
  await expect
    .poll(
      async () => {
        const album = await readPersistedAlbum(page);
        return album ? predicate(album) : false;
      },
      { timeout: 10_000, message },
    )
    .toBe(true);

  const album = await readPersistedAlbum(page);
  if (!album) throw new Error("album state disappeared after it was persisted");

  return album;
}

/* ------------------------------ Page manager ------------------------------ */

export function pageRow(page: Page, contentNumber: number): Locator {
  const handle = page.getByRole("button", {
    name: `Mover página ${contentNumber}`,
    exact: true,
  });
  return handle.locator(
    "xpath=ancestor::div[contains(concat(' ', normalize-space(@class), ' '), ' transition-all ')][1]",
  );
}

export function coverRow(page: Page): Locator {
  return page
    .getByText("Portada", { exact: true })
    .locator(
      "xpath=ancestor::div[contains(concat(' ', normalize-space(@class), ' '), ' transition-all ')][1]",
    );
}

/** Text of the content-page rows (cover excluded) of the page manager, in DOM order. */
export async function contentRowTexts(popover: Locator): Promise<string[]> {
  const texts = await popover.locator("div.transition-all.rounded-sm").allInnerTexts();
  return texts
    .map((text) => text.replace(/\s+/g, " ").trim())
    .filter((text) => /\bfotos?\b/.test(text));
}

export async function keyboardReorderPage(
  page: Page,
  contentNumber: number,
  direction: "up" | "down",
  options: { beforeDrop?: () => Promise<void> } = {},
): Promise<void> {
  const handle = page.getByRole("button", {
    name: `Mover página ${contentNumber}`,
    exact: true,
  });

  await handle.focus();
  await page.keyboard.press("Space");
  await page.keyboard.press(direction === "down" ? "ArrowDown" : "ArrowUp");

  // dnd-kit reorders optimistically while dragging; wait for that signal so the
  // drop key never races the in-flight move.
  await options.beforeDrop?.();

  await page.keyboard.press("Space");
}

/* --------------------------------- Export --------------------------------- */

export interface ExportedPdf {
  fileName: string;
  bytes: Buffer;
  pageCount: number;
  width: number;
  height: number;
}

export async function exportAlbum(page: Page): Promise<ExportedPdf> {
  const button = page.getByRole("button", { name: "Exportar álbum a PDF", exact: true });
  await expect(button).toBeEnabled();

  const [download] = await Promise.all([
    page.waitForEvent("download", { timeout: 60_000 }),
    button.click(),
  ]);

  const failure = await download.failure();
  if (failure) throw new Error(`PDF download failed: ${failure}`);

  const filePath = await download.path();
  if (!filePath) throw new Error("PDF download produced no file");

  const bytes = await readFile(filePath);
  const document = await PDFDocument.load(bytes);
  const { width, height } = document.getPage(0).getSize();

  return {
    fileName: download.suggestedFilename(),
    bytes,
    pageCount: document.getPageCount(),
    width,
    height,
  };
}
