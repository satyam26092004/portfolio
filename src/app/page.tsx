"use client";

import { useCallback, useState } from "react";
import HookstepHero from "@/components/HookstepHero";
import { LoaderScreen } from "@/components/LoaderScreen";

export default function Home() {
  const [loadingDone, setLoadingDone] = useState(false);

  const handleLoaderComplete = useCallback(() => {
    setLoadingDone(true);
  }, []);

  return (
    <main>
      {!loadingDone && <LoaderScreen onComplete={handleLoaderComplete} />}
      <HookstepHero globalLoading={!loadingDone} />
    </main>
  );
}
