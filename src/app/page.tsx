"use client";

import { PlatformGate } from "@/components/photo-album/platform-gate";
import { SplashScreen } from "@/components/photo-album/splash-screen";
import { DeskCanvas } from "@/components/photo-album/desk-canvas";
import { PersistenceErrorToast } from "@/components/photo-album/persistence-error-toast";
import { useAppFlowStore } from "@/store/use-app-flow-store";

export default function Home() {
  const phase = useAppFlowStore((state) => state.phase);
  const completeSplash = useAppFlowStore((state) => state.completeSplash);

  return (
    <PlatformGate>
      <PersistenceErrorToast />
      <div className="bg-background flex flex-1 flex-col items-center justify-center">
        {phase === "SPLASH" ? <SplashScreen onComplete={completeSplash} /> : <DeskCanvas />}
      </div>
    </PlatformGate>
  );
}
