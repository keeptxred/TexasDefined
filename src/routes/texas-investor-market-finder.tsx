import { createFileRoute } from '@tanstack/react-router';
import { texasDefinedBrand } from '@/brand/texasdefined';
import { buildCalculatorHead } from '@/lib/calculator-seo';
export const Route=createFileRoute('/texas-investor-market-finder')({
 head:()=>buildCalculatorHead(texasDefinedBrand,{
 canonicalPath:'/texas-investor-market-finder',
 title:'Texas Rental Market Finder | Census Housing Data',
 description:'Compare Texas ACS rent and home-value medians with margins of error, FHFA price history and HUD benchmarks. Test your own investment scenario.',
 featureList:['Statewide official Census housing indicators','Filter and sort by geography or reported value','Compare up to three areas','Separate user-entered gross-rent scenario'],
 }),
});
