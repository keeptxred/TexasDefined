import React from 'react';
import {renderToString} from 'react-dom/server';
import {createRootRoute,createRoute,createRouter,createMemoryHistory,Outlet,RouterProvider} from '@tanstack/react-router';
import {StatewideMunicipalityExplorer} from '@/components/directories/StatewideMunicipalityExplorer';
export async function renderInitialDirectory(){
 const rootRoute=createRootRoute({component:Outlet});
 const directory=createRoute({getParentRoute:()=>rootRoute,path:'/browse/cities',component:StatewideMunicipalityExplorer});
 const router=createRouter({routeTree:rootRoute.addChildren([directory]),history:createMemoryHistory({initialEntries:['/browse/cities']})});
 await router.load();
 return renderToString(<RouterProvider router={router}/>);
}
