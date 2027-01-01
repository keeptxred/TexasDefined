import { createFileRoute } from '@tanstack/react-router';
import { texasDefinedBrand } from '@/brand/texasdefined';
import { buildMeta, canonicalLink } from '@/lib/seo';
import { LazyRelocationServiceFinder } from '@/components/relocation/LazyRelocationServiceFinder';
const canonicalPath='/find-my-emergency-services';
const description='Texas emergency and community service guide: 911, 988, Poison Help, 2-1-1, local authority and address verification. Call 911 for immediate danger.';
export const Route=createFileRoute('/find-my-emergency-services')({head:()=>({meta:buildMeta(texasDefinedBrand,{canonicalPath,title:'Find Texas Emergency and Community Services',description,robots:'noindex, follow'}),links:[canonicalLink(texasDefinedBrand,canonicalPath)]}),component:()=> <LazyRelocationServiceFinder kind="emergency"/>});
