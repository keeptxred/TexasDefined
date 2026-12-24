import {createFileRoute} from '@tanstack/react-router';
import {texasDefinedBrand} from '@/brand/texasdefined';
import {buildCalculatorHead} from '@/lib/calculator-seo';
import {SELLER_FAQS} from '@/data/seller-planning-calculators';
export const Route = createFileRoute('/texas-seller-net-proceeds-calculator')({
  head:()=>buildCalculatorHead(texasDefinedBrand,{canonicalPath:'/texas-seller-net-proceeds-calculator',title:"Texas Seller Net Proceeds Calculator | Texas Defined",description:"Compare Texas home sale offers after mortgage payoff, negotiated fees, credits, property-tax proration and other closing expenses.",featureList:["Compare two sale scenarios","Estimate cash after loan and lien payoff","Prorate taxes by calendar closing date","Download assumptions and results as CSV"],faqs:SELLER_FAQS}),
});
