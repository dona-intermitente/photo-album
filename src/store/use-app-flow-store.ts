import { create } from "zustand";

export type AppPhase =
  "INITIALIZING" | "VIEWPORT_ERROR" | "SPLASH" | "PLATFORM_ACTIVE" | "MODAL_OPEN";

export type AppModalName = "pageManager" | "globalStyles" | "coverEditor" | "newAlbum";

interface AppFlowState {
  phase: AppPhase;
  activeModal: AppModalName | null;
  reportViewport: (isDesktop: boolean | null) => void;
  completeSplash: () => void;
  openModal: (modal: AppModalName) => void;
  closeModal: (modal?: AppModalName) => void;
}

const canTransition = (from: AppPhase, to: AppPhase): boolean => {
  switch (from) {
    case "INITIALIZING":
      return to === "VIEWPORT_ERROR" || to === "SPLASH";
    case "VIEWPORT_ERROR":
      // Se permite volver a INITIALIZING para reevaluar al cambiar tamaño.
      return to === "INITIALIZING" || to === "SPLASH";
    case "SPLASH":
      return to === "PLATFORM_ACTIVE";
    case "PLATFORM_ACTIVE":
      return to === "MODAL_OPEN";
    case "MODAL_OPEN":
      return to === "PLATFORM_ACTIVE" || to === "MODAL_OPEN";
    default:
      return false;
  }
};

export const useAppFlowStore = create<AppFlowState>()((set) => ({
  phase: "INITIALIZING",
  activeModal: null,

  reportViewport: (isDesktop) =>
    set((state) => {
      if (isDesktop === null) {
        if (state.phase === "VIEWPORT_ERROR") {
          return canTransition(state.phase, "INITIALIZING")
            ? { phase: "INITIALIZING", activeModal: null }
            : state;
        }
        return state;
      }

      if (!isDesktop) {
        if (state.phase === "INITIALIZING" || state.phase === "VIEWPORT_ERROR") {
          return state.phase === "VIEWPORT_ERROR"
            ? state
            : canTransition(state.phase, "VIEWPORT_ERROR")
              ? { phase: "VIEWPORT_ERROR", activeModal: null }
              : state;
        }
        // Si ya estamos en splash/plataforma y la ventana se achica, bloqueamos.
        if (
          state.phase === "SPLASH" ||
          state.phase === "PLATFORM_ACTIVE" ||
          state.phase === "MODAL_OPEN"
        ) {
          return { phase: "VIEWPORT_ERROR", activeModal: null };
        }
        return state;
      }

      // isDesktop === true
      if (state.phase === "INITIALIZING" || state.phase === "VIEWPORT_ERROR") {
        return canTransition(state.phase, "SPLASH")
          ? { phase: "SPLASH", activeModal: null }
          : state;
      }

      return state;
    }),

  completeSplash: () =>
    set((state) => {
      if (!canTransition(state.phase, "PLATFORM_ACTIVE")) return state;
      return { phase: "PLATFORM_ACTIVE", activeModal: null };
    }),

  openModal: (modal) =>
    set((state) => {
      if (state.phase !== "PLATFORM_ACTIVE" && state.phase !== "MODAL_OPEN") return state;
      if (!canTransition(state.phase, "MODAL_OPEN")) return state;
      return { phase: "MODAL_OPEN", activeModal: modal };
    }),

  closeModal: (modal) =>
    set((state) => {
      if (state.phase !== "MODAL_OPEN") return state;
      if (modal && state.activeModal && state.activeModal !== modal) return state;
      if (!canTransition(state.phase, "PLATFORM_ACTIVE")) return state;
      return { phase: "PLATFORM_ACTIVE", activeModal: null };
    }),
}));
