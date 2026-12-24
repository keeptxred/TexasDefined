import { createFileRoute } from '@tanstack/react-router';
import { texasDefinedBrand } from '@/brand/texasdefined';
import { buildCalculatorHead } from '@/lib/calculator-seo';
export const Route = createFileRoute('/texas-acreage-converter')({
  head: () => buildCalculatorHead(texasDefinedBrand, {
    canonicalPath: '/texas-acreage-converter',
    title: 'Texas Acreage Converter | Acres & Lot Size',
    description: 'Convert acres, square feet, hectares and other land measurements. Estimate rectangular dimensions or acreage using exact international-foot conversion factors.',
    featureList: ['Convert land areas between eight units','Estimate square or custom-ratio rectangle dimensions','Convert measured rectangular length and width','Compare field sizes with and without end zones'],
    applicationCategory: 'UtilitiesApplication',
  }),
});
