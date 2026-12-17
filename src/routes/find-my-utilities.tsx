import { createFileRoute } from '@tanstack/react-router';
import { texasDefinedBrand } from '@/brand/texasdefined';
import { buildMeta, canonicalLink } from '@/lib/seo';
import { LazyRelocationServiceFinder } from '@/components/relocation/LazyRelocationServiceFinder';
const canonicalPath='/find-my-utilities';
const description='Find Texas water and sewer service, electric delivery territories and retail electricity options using official PUCT and Power to Choose tools.';
export const Route=createFileRoute('/find-my-utilities')({head:()=>({meta:buildMeta(texasDefinedBrand,{canonicalPath,title:'Find Texas Utility Providers: Electricity, Water and Sewer',description}),links:[canonicalLink(texasDefinedBrand,canonicalPath)]}),component:()=> <LazyRelocationServiceFinder kind="utilities"/>});
