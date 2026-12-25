import { createFileRoute } from '@tanstack/react-router';
import { texasDefinedBrand } from '@/brand/texasdefined';
import { buildCalculatorHead } from '@/lib/calculator-seo';

export const Route = createFileRoute('/texas-title-insurance-calculator')({
  head: () => buildCalculatorHead(texasDefinedBrand, {
    canonicalPath: '/texas-title-insurance-calculator',
    title: 'Texas Title Insurance Calculator | Official Rates',
    description: 'Calculate Texas residential owner and lender title premiums using the current adopted rate schedule, simultaneous-issue rules and current per-policy guaranty fee.',
    featureList: ['Official basic premium by policy face amount', 'Separate owner and loan policy calculations', 'Conditional simultaneous issuance', 'Residential survey exception amendment and guaranty fees'],
  }),
});
