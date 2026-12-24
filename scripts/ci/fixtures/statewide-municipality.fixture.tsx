import React from 'react';
import {createRoot} from 'react-dom/client';
import {createRootRoute,createRoute,createRouter,createMemoryHistory,Outlet,RouterProvider} from '@tanstack/react-router';
import {StatewideMunicipalityExplorer} from '@/components/directories/StatewideMunicipalityExplorer';
import '@/styles.css';
const rootRoute=createRootRoute({component:Outlet});
const directory=createRoute({getParentRoute:()=>rootRoute,path:'/browse/cities',component:StatewideMunicipalityExplorer});
const router=createRouter({routeTree:rootRoute.addChildren([directory]),history:createMemoryHistory({initialEntries:['/browse/cities']})});
createRoot(document.getElementById('root')!).render(<RouterProvider router={router}/>);
