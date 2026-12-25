import { createFileRoute } from '@tanstack/react-router';
import { texasDefinedBrand } from '@/brand/texasdefined';
import { buildCalculatorHead } from '@/lib/calculator-seo';
const description="Model acquisition, rehab costs, refinance proceeds, cash remaining, cash flow and debt coverage with editable Texas property assumptions.";
export const Route=createFileRoute('/texas-brrrr-calculator')({head:()=>buildCalculatorHead(texasDefinedBrand,{canonicalPath:'/texas-brrrr-calculator',title:"Texas BRRRR Calculator | Rehab & Refinance",description,featureList:["Compare rehab and refinance costs","Estimate cash recovered and remaining capital","Model operating cash flow and debt coverage"]})});