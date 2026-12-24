import {createFileRoute} from '@tanstack/react-router';
import {texasDefinedBrand} from '@/brand/texasdefined';
import {buildCalculatorHead} from '@/lib/calculator-seo';
import {RENOVATION_FAQS} from '@/data/seller-planning-calculators';
export const Route = createFileRoute('/texas-home-renovation-roi-calculator')({
  head:()=>buildCalculatorHead(texasDefinedBrand,{canonicalPath:'/texas-home-renovation-roi-calculator',title:"Texas Home Renovation ROI Calculator | Texas Defined",description:"Compare renovation spending, resale price lift and incremental selling costs with three editable scenarios. See break-even and negative returns.",featureList:["Compare low, middle and high price-lift scenarios","Estimate break-even resale lift","Calculate gross cost recoupment and net financial impact","Download renovation scenarios as CSV"],faqs:RENOVATION_FAQS}),
});
