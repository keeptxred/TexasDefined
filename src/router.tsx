import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { applyLeafOnlyParentRouteFixes } from "./lib/leaf-only-parent-routes";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  applyLeafOnlyParentRouteFixes();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
    // Keep fresh SSR route data intact through the first client hydration pass.
    // Unconditionally stale loaders re-fetch immediately and can briefly
    // empty <Outlet> on slower mobile connections; this bounded window does
    // not affect per-request SSR freshness or explicit route invalidation.
    defaultStaleTime: 30_000,
  });

  // Offline diagnostic only; never merge this branch. No data, URL query or credentials logged.
  if (typeof window !== "undefined" && window.location.hostname === "127.0.0.1") {
    const w = window as any;
    const trace: any[] = w.__tdFishingOfflineRouterTrace = [];
    const snap = (event: string) => {
      const state = router.state as any;
      const matches = (rows: any[] | undefined) => (rows ?? []).map(m => ({id:m.id,routeId:m.routeId,status:m.status,ssr:m.ssr,fetching:m.isFetching,forcePending:!!m._forcePending,displayPending:!!m._displayPending,loaderPromise:!!m._nonReactive?.loaderPromise,loadPromise:!!m._nonReactive?.loadPromise,dehydrated:m._nonReactive?.dehydrated,hasLoaderData:m.loaderData!==undefined,componentsLoaded:!!(router as any).looseRoutesById?.[m.routeId]?._componentsLoaded,componentPromise:!!(router as any).looseRoutesById?.[m.routeId]?._componentsPromise,preload:typeof (router as any).looseRoutesById?.[m.routeId]?.options?.component?.preload==="function"}));
      const d=w.$_TSR?.router;
      const row={event,ms:Math.round(performance.now()),status:state.status,isLoading:state.isLoading,location:state.location?.pathname,dehydratedLastMatchId:d?.lastMatchId,dehydratedMatches:d?.matches?.map((m:any)=>({id:m.i,status:m.s,ssr:m.ssr,hasLoaderData:m.l!==undefined})),matches:matches(state.matches),pendingMatches:matches(state.pendingMatches)};
      const last=trace.at(-1);
      if (!last || JSON.stringify({...row,event:"",ms:0})!==JSON.stringify({...last,event:"",ms:0})) trace.push(row);
      if(trace.length>200)trace.shift();
    };
    const route=(router as any).looseRoutesById?.["/fishing"];
    const component=route?.options?.component;
    const originalPreload=component?.preload;
    const moduleTrace:any[]=w.__tdFishingOfflineModuleTrace??=[];
    w.__tdFishingOfflineModuleTrace=moduleTrace;
    if(typeof originalPreload==="function"){
      component.preload=function(){
        moduleTrace.push({event:"preload-start",ms:Math.round(performance.now()),componentsLoaded:!!route._componentsLoaded,promise:!!route._componentsPromise});
        const ret=originalPreload.call(this);
        if(ret&&typeof ret.then==="function")ret.then(()=>moduleTrace.push({event:"preload-resolved",ms:Math.round(performance.now())}),()=>moduleTrace.push({event:"preload-rejected",ms:Math.round(performance.now())}));
        else moduleTrace.push({event:"preload-returned-sync",ms:Math.round(performance.now())});
        return ret;
      }
    }
    snap("router-created");
    const rawRouter=router as any;
    const store=rawRouter.__store??rawRouter.store;
    if(typeof store?.subscribe==="function"){const unsubscribe=store.subscribe(()=>snap("store-update"));window.setTimeout(()=>{if(typeof unsubscribe==="function")unsubscribe();else unsubscribe?.unsubscribe?.()},30000);}
    w.__tdFishingOfflineStoreObserved=typeof store?.subscribe==="function";
    for(const e of ["onBeforeNavigate","onBeforeLoad","onLoad","onBeforeRouteMount","onResolved","onRendered"])(router as any).subscribe(e,()=>snap(e));
    const interval=window.setInterval(()=>snap("sample"),100);
    window.setTimeout(()=>{snap("final");window.clearInterval(interval)},30000);
  }

  return router;
};
