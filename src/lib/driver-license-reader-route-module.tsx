import { createElement } from "react";
import { lazyRouteComponent } from "@tanstack/react-router";

// Keep the real module promise outside the route file. TanStack awaits this
// preload before rendering and hydration; a separate React.lazy/Suspense
// boundary could replace completed SSR with a loading screen.
type DriverLicenseReaderModule = typeof import("@/components/editorial/TrackTexasDriverLicensePage");
let readerModule: DriverLicenseReaderModule | undefined;
let readerPromise: Promise<DriverLicenseReaderModule> | undefined;
const loadReaderModule = () => readerPromise ??= import("@/components/editorial/TrackTexasDriverLicensePage").then(module => {
  readerModule = module;
  return module;
});
const ReaderLazyFallback = lazyRouteComponent(loadReaderModule, "TrackTexasDriverLicensePage");
export async function preloadDriverLicenseReader() {
  try {
    await loadReaderModule();
  } catch {
    await ReaderLazyFallback.preload?.();
  }
}
function DriverLicenseReaderPreloadedPage() {
  return createElement(readerModule?.TrackTexasDriverLicensePage ?? ReaderLazyFallback);
}
export const DriverLicenseReaderRouteComponent = Object.assign(DriverLicenseReaderPreloadedPage, { preload: preloadDriverLicenseReader });
