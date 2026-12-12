import { create } from "zustand";
import { AlbumCoverData, Page, Photo } from "@/types/photo-album";
import { createJSONStorage, persist } from "zustand/middleware";
import { del, get, set } from "idb-keyval";
import { DEFAULT_ALBUM_COVER } from "@/lib/constants";

interface AlbumPhotoState {
  pages: Page[];
  currentPageIndex: number;
  selectedPhotos: Photo[];

  addPage: () => void;
  deletePage: (pageId: number) => void;
  reorderPages: (pages: Page[]) => void;
  addPhotosToCurrentPage: (photos: Photo[]) => void;
  deleteSelectedPhotos: () => void;
  setCurrentPageIndex: (index: number) => void;
  toggleSelectedPhoto: (photo: Photo) => void;
  setPageBackgroundColor: (pageIndex: number, color?: string) => void;
  setAllPagesBackgroundColor: (color?: string) => void;
  resetAllPagesBackgroundColor: () => void;
  updateCover: (patch: Partial<AlbumCoverData>) => void;
  resetAlbum: () => Promise<void>;
}

const ALBUM_STORAGE_KEY = "album-photo-storage";
const WRITE_DEBOUNCE_MS = 300;

export type PersistenceIssueKind = "read" | "write";

export interface PersistenceIssue {
  kind: PersistenceIssueKind;
  isQuotaError: boolean;
}

let lastIssue: PersistenceIssue | null = null;
const issueListeners = new Set<(issue: PersistenceIssue) => void>();

function isQuotaExceededError(error: unknown): boolean {
  return (
    typeof DOMException !== "undefined" &&
    error instanceof DOMException &&
    (error.name === "QuotaExceededError" || error.name === "NS_ERROR_DOM_QUOTA_REACHED")
  );
}

function reportPersistenceIssue(kind: PersistenceIssueKind, error?: unknown) {
  const issue: PersistenceIssue = { kind, isQuotaError: isQuotaExceededError(error) };
  lastIssue = issue;
  issueListeners.forEach((listener) => listener(issue));
}

export function subscribeToPersistenceIssues(listener: (issue: PersistenceIssue) => void) {
  issueListeners.add(listener);

  if (lastIssue) {
    const pendingIssue = lastIssue;
    lastIssue = null;
    listener(pendingIssue);
  }

  return () => {
    issueListeners.delete(listener);
  };
}

let storageQueue: Promise<unknown> = Promise.resolve();

function enqueueStorageOp<T>(op: () => Promise<T>): Promise<T> {
  const next = storageQueue.then(op, op);
  storageQueue = next.catch(() => {});
  return next;
}

let pendingWrite: { name: string; value: string } | null = null;
let writeTimer: ReturnType<typeof setTimeout> | null = null;

function cancelPendingWrite() {
  pendingWrite = null;

  if (writeTimer !== null) {
    clearTimeout(writeTimer);
    writeTimer = null;
  }
}

async function flushPendingWrite(): Promise<void> {
  if (writeTimer !== null) {
    clearTimeout(writeTimer);
    writeTimer = null;
  }

  const write = pendingWrite;
  pendingWrite = null;

  if (!write) {
    return;
  }

  try {
    await enqueueStorageOp(() => set(write.name, write.value));
  } catch (error) {
    reportPersistenceIssue("write", error);
  }
}

function scheduleWrite(name: string, value: string) {
  pendingWrite = { name, value };

  if (writeTimer !== null) {
    clearTimeout(writeTimer);
  }

  writeTimer = setTimeout(() => {
    writeTimer = null;
    void flushPendingWrite();
  }, WRITE_DEBOUNCE_MS);
}

const indexedDBStorage = {
  getItem: (name: string) =>
    enqueueStorageOp(async () => {
      try {
        return (await get(name)) || null;
      } catch (error) {
        reportPersistenceIssue("read", error);
        return null;
      }
    }),
  setItem: (name: string, value: string) => {
    scheduleWrite(name, value);
    return Promise.resolve();
  },
  removeItem: (name: string) => {
    cancelPendingWrite();
    return enqueueStorageOp(() => del(name)).catch((error) => {
      reportPersistenceIssue("write", error);
    });
  },
};

if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => {
    void flushPendingWrite();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      void flushPendingWrite();
    }
  });
}

function createDefaultCoverPage(id = 0, backgroundColor?: string): Page {
  return {
    id,
    photos: [],
    backgroundColor,
    isCover: true,
    cover: { ...DEFAULT_ALBUM_COVER },
  };
}

function normalizePages(pages: Page[]): Page[] {
  if (!Array.isArray(pages) || pages.length === 0) {
    return [createDefaultCoverPage()];
  }

  const coverIndex = pages.findIndex((page) => page.isCover);

  if (coverIndex === -1) {
    if (pages.length === 1 && pages[0].photos.length === 0) {
      return [createDefaultCoverPage(pages[0].id, pages[0].backgroundColor)];
    }

    const nextCoverId = Math.max(0, ...pages.map((page) => page.id)) + 1;
    return [createDefaultCoverPage(nextCoverId), ...pages];
  }

  const rawCoverPage = pages[coverIndex];
  const normalizedCoverPage: Page = {
    ...rawCoverPage,
    isCover: true,
    cover: {
      ...DEFAULT_ALBUM_COVER,
      ...rawCoverPage.cover,
    },
  };

  const contentPages = pages
    .filter((_, index) => index !== coverIndex)
    .map((page) => (page.isCover ? { ...page, isCover: false } : page));

  return [normalizedCoverPage, ...contentPages];
}

export const useAlbumPhotoStore = create<AlbumPhotoState>()(
  persist(
    (set) => ({
      pages: [createDefaultCoverPage()],
      currentPageIndex: 0,
      selectedPhotos: [],

      setCurrentPageIndex: (index: number) => set(() => ({ currentPageIndex: index })),

      addPage: () =>
        set((state) => {
          const nextId = Math.max(0, ...state.pages.map((page) => page.id)) + 1;
          return {
            pages: [...state.pages, { id: nextId, photos: [] }],
            currentPageIndex: state.pages.length,
          };
        }),

      reorderPages: (pages: Page[]) =>
        set((state) => {
          const normalized = normalizePages(pages);
          const currentPage = state.pages[state.currentPageIndex];
          const newCurrentIndex = currentPage
            ? normalized.findIndex((p) => p.id === currentPage.id)
            : 0;

          return {
            pages: normalized,
            currentPageIndex: newCurrentIndex >= 0 ? newCurrentIndex : 0,
          };
        }),

      deletePage: (pageId: number) =>
        set((state) => {
          if (state.pages.length <= 1) {
            return state;
          }

          const targetIndex = state.pages.findIndex((page) => page.id === pageId);
          if (targetIndex === -1 || state.pages[targetIndex]?.isCover) {
            return state;
          }

          const nextPages = state.pages.filter((page) => page.id !== pageId);
          let nextIndex = state.currentPageIndex;

          if (state.currentPageIndex === targetIndex) {
            nextIndex = Math.min(targetIndex, nextPages.length - 1);
          } else if (state.currentPageIndex > targetIndex) {
            nextIndex = state.currentPageIndex - 1;
          }

          return {
            pages: nextPages,
            currentPageIndex: Math.max(0, nextIndex),
          };
        }),

      addPhotosToCurrentPage: (photos: Photo[]) =>
        set((state) => ({
          pages: state.pages.map((page, index) =>
            index === state.currentPageIndex
              ? { ...page, photos: [...page.photos, ...photos] }
              : page,
          ),
        })),

      toggleSelectedPhoto: (photo: Photo) =>
        set((state) => ({
          selectedPhotos: state.selectedPhotos.some((sPhoto) => sPhoto.id === photo.id)
            ? state.selectedPhotos.filter((sPhoto) => sPhoto.id !== photo.id)
            : [...state.selectedPhotos, photo],
        })),

      deleteSelectedPhotos: () =>
        set((state) => ({
          pages: state.pages.map((page, index) =>
            index === state.currentPageIndex
              ? {
                  ...page,
                  photos: page.photos.filter(
                    (photo) => !state.selectedPhotos.some((sPhoto) => sPhoto.id === photo.id),
                  ),
                }
              : page,
          ),
          selectedPhotos: [],
        })),

      setPageBackgroundColor: (pageIndex: number, color?: string) =>
        set((state) => ({
          pages: state.pages.map((page, index) =>
            index === pageIndex ? { ...page, backgroundColor: color } : page,
          ),
        })),

      setAllPagesBackgroundColor: (color?: string) =>
        set((state) => ({
          pages: state.pages.map((page) => ({
            ...page,
            backgroundColor: color,
          })),
        })),

      resetAllPagesBackgroundColor: () =>
        set((state) => ({
          pages: state.pages.map((page) => ({
            ...page,
            backgroundColor: undefined,
          })),
        })),

      updateCover: (patch: Partial<AlbumCoverData>) =>
        set((state) => ({
          pages: state.pages.map((page) =>
            page.isCover
              ? {
                  ...page,
                  cover: {
                    ...DEFAULT_ALBUM_COVER,
                    ...page.cover,
                    ...patch,
                  },
                }
              : page,
          ),
        })),

      resetAlbum: async () => {
        await useAlbumPhotoStore.persist.clearStorage();

        if (typeof window !== "undefined") {
          try {
            window.localStorage.removeItem(ALBUM_STORAGE_KEY);
          } catch {
            // Ignora errores de acceso a localStorage en entornos restringidos.
          }
        }

        set({
          pages: [createDefaultCoverPage()],
          currentPageIndex: 0,
          selectedPhotos: [],
        });

        cancelPendingWrite();
      },
    }),
    {
      name: ALBUM_STORAGE_KEY,
      storage: createJSONStorage(() => indexedDBStorage),
      onRehydrateStorage: () => (_state, error) => {
        if (error) {
          reportPersistenceIssue("read", error);
        }
      },
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<AlbumPhotoState> | undefined;
        const normalizedPages = normalizePages(persisted?.pages ?? currentState.pages);
        const rawIndex = persisted?.currentPageIndex ?? currentState.currentPageIndex;
        const safeIndex = Math.max(0, Math.min(rawIndex, normalizedPages.length - 1));

        return {
          ...currentState,
          ...persisted,
          pages: normalizedPages,
          currentPageIndex: safeIndex,
          selectedPhotos: [],
        };
      },
    },
  ),
);
