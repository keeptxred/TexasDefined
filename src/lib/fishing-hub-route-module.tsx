import { createElement } from "react";
import { lazyRouteComponent } from "@tanstack/react-router";
// One real dynamic module promise shared by the router preload and the reader.
// A resolved TanStack preload marker is not proof of this separate module being
// evaluated. Keep a synchronously renderable component after that actual import.
type FishingHubModule = typeof import("@/components/fishing/FishingHub");
let fishingHubModule: FishingHubModule | undefined;
let fishingHubPromise: Promise<FishingHubModule> | undefined;
const loadFishingHubModule = () => fishingHubPromise ??= import("@/components/fishing/FishingHub").then(module => {
  fishingHubModule = module;
  return module;
});
const FishingHubLazyFallback = lazyRouteComponent(loadFishingHubModule, "FishingHubRoutePage");
export async function preloadFishingHubRoute() {
  try {
    await loadFishingHubModule();
  } catch {
    // Retain the standard TanStack module/error recovery on genuine failure.
    await FishingHubLazyFallback.preload?.();
  }
}
function FishingHubPreloadedPage() {
  return createElement(fishingHubModule?.FishingHubRoutePage ?? FishingHubLazyFallback);
}
export const FishingHubRouteComponent = Object.assign(FishingHubPreloadedPage, { preload: preloadFishingHubRoute });

