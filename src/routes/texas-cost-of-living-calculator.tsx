import { createFileRoute } from '@tanstack/react-router';
import { texasDefinedBrand } from '@/brand/texasdefined';
import { buildCalculatorHead } from '@/lib/calculator-seo';

const description = 'Compare current monthly spending with a Texas destination using adjustable comparable cost indexes, then build a detailed address-specific budget with local category planners.';

export const Route = createFileRoute('/texas-cost-of-living-calculator')({
  head: () => buildCalculatorHead(texasDefinedBrand, {
    canonicalPath: '/texas-cost-of-living-calculator',
    title: 'Texas Cost of Living Calculator | Compare Household Budgets',
    description,
    featureList: ['Start with what your household spends now', 'Enter comparable current and target price indexes', 'Estimate a possible budget for another Texas area', 'Continue into salary and relocation planning'],
  }),
});
