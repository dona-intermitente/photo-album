"use client";

import { useEffect } from "react";
import { MIN_VIEWPORT_WIDTH } from "@/lib/constants";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useAppFlowStore } from "@/store/use-app-flow-store";
import { ViewportError } from "./viewport-error";

type PlatformGateProps = {
  children: React.ReactNode;
};

/**
 * Gate de plataforma. Vive dentro de `page.tsx`, nunca envolviendo `children`
 * en el layout: si un componente condicional decide no renderizar un segmento
 * de ruta, Next no puede validar instant navigation y reporta "dropped segment".
 *
 * Lee la fase desde el store global (INITIALIZING / VIEWPORT_ERROR / SPLASH /
 * PLATFORM_ACTIVE / MODAL_OPEN) sin cambiar su posición en el árbol.
 */
export function PlatformGate({ children }: PlatformGateProps) {
  const isDesktop = useMediaQuery(`(min-width: ${MIN_VIEWPORT_WIDTH}px)`);
  const phase = useAppFlowStore((state) => state.phase);
  const reportViewport = useAppFlowStore((state) => state.reportViewport);

  useEffect(() => {
    reportViewport(isDesktop);
  }, [isDesktop, reportViewport]);

  // INITIALIZING: sin medir todavía (SSR y primer render de hidratación).
  if (phase === "INITIALIZING") {
    return <div className="flex-1 bg-background" aria-hidden />;
  }

  // VIEWPORT_ERROR: pantalla chica.
  if (phase === "VIEWPORT_ERROR") {
    return <ViewportError />;
  }

  // SPLASH / PLATFORM_ACTIVE / MODAL_OPEN: el contenido decide qué mostrar.
  return <>{children}</>;
}
