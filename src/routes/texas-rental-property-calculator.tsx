import { createFileRoute } from '@tanstack/react-router';
import { texasDefinedBrand } from '@/brand/texasdefined';
import { buildCalculatorHead } from '@/lib/calculator-seo';
const description="Estimate rental property cash flow, NOI, cap rate, cash-on-cash return and operating debt coverage with editable property-specific Texas assumptions.";
export const Route=createFileRoute('/texas-rental-property-calculator')({head:()=>buildCalculatorHead(texasDefinedBrand,{canonicalPath:'/texas-rental-property-calculator',title:"Texas Rental Property Calculator | NOI & Cash Flow",description,featureList:["Estimate cash flow and NOI","Compare cap rate and cash-on-cash return","Evaluate debt coverage and downside assumptions"]})});