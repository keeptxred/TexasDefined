import { createElement, type ComponentType } from "react";
import { Outlet, useChildMatches } from "@tanstack/react-router";

import { Route as fishingRoute } from "@/routes/fishing";
import { preloadFishingHubRoute } from "@/lib/fishing-hub-route-module";
import { Route as fishingAccessRoute } from "@/routes/fishing.access";
import { Route as fishingGuidesRoute } from "@/routes/fishing.guides";
import { Route as fishingLakesRoute } from "@/routes/fishing.lakes";
import { Route as fishingLakeRoute } from "@/routes/fishing.lakes.$slug";
import { Route as fishingReportsRoute } from "@/routes/fishing.reports";
import { Route as fishingServicesRoute } from "@/routes/fishing.services";
import { Route as fishingSpeciesRoute } from "@/routes/fishing.species";
import { Route as fishingTechniquesRoute } from "@/routes/fishing.techniques";
import { Route as guidesRoute } from "@/routes/guides";
import { Route as huntingRoute } from "@/routes/hunting";
import { Route as landscapesRoute } from "@/routes/explore.landscapes";
import { Route as movingToTexasRoute } from "@/routes/moving-to-texas";
import { Route as partnerWithUsRoute } from "@/routes/partner-with-us";
import { Route as paintedChurchesRoute } from "@/routes/explore.painted-churches";
import { Route as paintedChurchGlossaryRoute } from "@/routes/explore.painted-churches.glossary";
import { Route as paintedChurchHeritageRoute } from "@/routes/explore.painted-churches.heritage";
import { Route as paintedChurchPeopleRoute } from "@/routes/explore.painted-churches.people";
import { Route as paintedChurchPreservationRoute } from "@/routes/explore.painted-churches.preservation";
import { Route as paintedChurchRoutesRoute } from "@/routes/explore.painted-churches.routes";
import { Route as paintedChurchSymbolsRoute } from "@/routes/explore.painted-churches.symbols";
import { Route as paintedChurchTechniquesRoute } from "@/routes/explore.painted-churches.techniques";
import { Route as topAttractionsRoute } from "@/routes/explore.top-attractions";
import { Route as sportsRoute } from "@/routes/sports";
import { Route as sportsVenuesRoute } from "@/routes/sports-venues";
import { Route as texasDataRoute } from "@/routes/texas-data";

const patchedRoutes = new WeakSet<object>();
type PreloadableRouteComponent = ComponentType & { preload?: () => unknown };

/**
 * Some page routes also become TanStack layout parents because dot-named route
 * files live below them. Their existing hub component/head should apply only
 * when that parent is the leaf match. Descendants need the Outlet and their own
 * head so child content and self-canonicals can render normally.
 */
function makeLeafOnlyParent(route: any) {
  if (patchedRoutes.has(route)) return;

  const OriginalComponent = route.options.component as PreloadableRouteComponent | undefined;
  const originalHead = route.options.head as ((context: any) => unknown) | undefined;

  function LeafOnlyParentRoute() {
    const childMatches = useChildMatches();
    if (typeof window !== "undefined" && window.location.hostname === "127.0.0.1" && route === fishingRoute) {
      const trace=(window as any).__tdFishingOfflineModuleTrace??=[];(window as any).__tdFishingOfflineModuleTrace=trace;
      if(trace.length<150)trace.push({event:"leaf-wrapper-render",ms:Math.round(performance.now()),children:childMatches.length,originalName:OriginalComponent?.name});
    }
    if (childMatches.length > 0) return <Outlet />;
    return OriginalComponent ? createElement(OriginalComponent) : <Outlet />;
  }

  // Forward router-owned preloads for the fishing hub and access directory.
  // TanStack awaits matched-route component preloads before hydration.
  // Without this hook the wrapper hides the preload, and a slow client
  // can replace already-rendered SSR content with a pending fallback.
  if (route === fishingRoute) {
    // The build wraps the file-route component in its own split preload;
    // await that outer route component AND the actual inner hub module.
    const outerPreload = OriginalComponent?.preload;
    Object.assign(LeafOnlyParentRoute, { preload: () => {
      const hubReady = preloadFishingHubRoute();
      return outerPreload && outerPreload !== preloadFishingHubRoute
        ? Promise.all([hubReady, outerPreload()]).then(() => undefined)
        : hubReady;
    } });
  } else if (route === fishingAccessRoute && OriginalComponent?.preload) {
    Object.assign(LeafOnlyParentRoute, { preload: OriginalComponent.preload });
  }

  route.update({
    component: LeafOnlyParentRoute,
    ...(originalHead
      ? {
          head: (context: any) => {
            const leafMatch = context.matches.at(-1);
            if (!leafMatch || leafMatch.id !== context.match.id) return {};
            return originalHead(context);
          },
        }
      : {}),
  });

  patchedRoutes.add(route);
}

const LEAF_ONLY_PARENT_ROUTES = [
  fishingRoute,
  fishingLakesRoute,
  fishingLakeRoute,
  fishingGuidesRoute,
  fishingReportsRoute,
  fishingTechniquesRoute,
  fishingSpeciesRoute,
  fishingAccessRoute,
  fishingServicesRoute,
  guidesRoute,
  huntingRoute,
  landscapesRoute,
  movingToTexasRoute,
  partnerWithUsRoute,
  paintedChurchesRoute,
  paintedChurchTechniquesRoute,
  paintedChurchSymbolsRoute,
  paintedChurchPeopleRoute,
  paintedChurchHeritageRoute,
  paintedChurchPreservationRoute,
  paintedChurchGlossaryRoute,
  paintedChurchRoutesRoute,
  topAttractionsRoute,
  sportsRoute,
  sportsVenuesRoute,
  texasDataRoute,
] as const;

export function applyLeafOnlyParentRouteFixes() {
  for (const route of LEAF_ONLY_PARENT_ROUTES) makeLeafOnlyParent(route);
}
