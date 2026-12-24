import { createFileRoute } from '@tanstack/react-router';
import { texasDefinedBrand } from '@/brand/texasdefined';
import { absoluteUrl, buildMeta, canonicalLink, jsonLd } from '@/lib/seo';
const canonicalPath='/texas-city-property-tax-rates';
const title='Texas City Property Tax Rates & Comparison';
const description='Find official Texas municipal property-tax rates, compare annual adopted and no-new-revenue benchmarks, estimate city-only taxes and download source-linked CSV data.';
const pageUrl=absoluteUrl(texasDefinedBrand,canonicalPath);
export const Route=createFileRoute('/texas-city-property-tax-rates')({
  validateSearch:(search:Record<string,unknown>)=>({county:typeof search.county==='string'&&/^[a-z0-9-]{1,50}$/.test(search.county)?search.county:undefined}),
  head:()=>({
    meta:buildMeta(texasDefinedBrand,{canonicalPath,title:title,description:description}),
    links:[canonicalLink(texasDefinedBrand,canonicalPath)],
    scripts:[jsonLd({'@context':'https://schema.org','@graph':[
      {'@type':'WebApplication','@id':pageUrl+'#tool',name:title,description,url:pageUrl,applicationCategory:'FinanceApplication',operatingSystem:'Any browser',isAccessibleForFree:true},
      {'@type':'BreadcrumbList','@id':pageUrl+'#breadcrumb',itemListElement:[
        {'@type':'ListItem',position:1,name:'Home',item:absoluteUrl(texasDefinedBrand,'/')},
        {'@type':'ListItem',position:2,name:'Property',item:absoluteUrl(texasDefinedBrand,'/property')},
        {'@type':'ListItem',position:3,name:title,item:pageUrl}
      ]}
    ]})]
  })
});
