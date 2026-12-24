import {createFileRoute} from '@tanstack/react-router';
import {texasDefinedBrand} from '@/brand/texasdefined';
import {buildCalculatorHead} from '@/lib/calculator-seo';
export const Route=createFileRoute('/texas-investor-property-screener')({head:()=>buildCalculatorHead(texasDefinedBrand,{canonicalPath:'/texas-investor-property-screener',title:'Texas Investor Property Screener | Compare Scenarios',description:'Compare your own anonymized rental scenarios across Texas using yield, NOI, cash flow, cap rate and operating DSCR. No active listing feed or market averages.',featureList:['Import your own scenario CSV locally','Filter on entered price, yield, cash flow and operating coverage','Sort and export comparable scenario results']})});
