import { createElement } from "react";
import { lazyRouteComponent } from "@tanstack/react-router";
// One real dynamic module promise shared by the router preload and the reader.
// A resolved TanStack preload marker is not proof of this separate module being
// evaluated. Keep a synchronously renderable component after that actual import.
type FishingHubModule = typeof import("@/components/fishing/FishingHub");
function traceFishingRouteOffline(event:string) {
  if(typeof window!=="undefined"&&window.location.hostname==="127.0.0.1"){
    const w=window as any;
    const trace=w.__tdFishingOfflineModuleTrace??=[];
    if(trace.length<150)trace.push({event,ms:Math.round(performance.now()),routeModule:import.meta.url,cache:!!fishingHubModule,promise:!!fishingHubPromise,stack:event==="pending-render"?new Error().stack?.slice(0,2200):undefined});
    w.__tdFishingOfflineModuleTrace=trace;
  }
  return undefined;
}
let fishingHubModule: FishingHubModule | undefined;
let fishingHubPromise: Promise<FishingHubModule> | undefined;
const loadFishingHubModule = () => fishingHubPromise ??= import("@/components/fishing/FishingHub").then(module => {
  fishingHubModule = module;
  traceFishingRouteOffline("actual-route-module-cache-set");
  return module;
});
const FishingHubLazyFallback = lazyRouteComponent(loadFishingHubModule, "FishingHubRoutePage");
export async function preloadFishingHubRoute() {
  traceFishingRouteOffline("actual-route-preload-start");
  try {
    await loadFishingHubModule();
    traceFishingRouteOffline("actual-route-preload-resolved");
  } catch {
    // Retain the standard TanStack module/error recovery on genuine failure.
    await FishingHubLazyFallback.preload?.();
  }
}
function FishingHubPreloadedPage() {
  traceFishingRouteOffline("route-component-render");
  return createElement(fishingHubModule?.FishingHubRoutePage ?? FishingHubLazyFallback);
}
export const FishingHubRouteComponent = Object.assign(FishingHubPreloadedPage, { preload: preloadFishingHubRoute });

