import { createLazyFileRoute } from '@tanstack/react-router';
import { CalculatorPage } from '@/components/calculators/CalculatorPage';
import { RentalInvestmentCalculator } from '@/components/calculators/RentalInvestmentCalculator';
import { InvestmentMethodology } from '@/components/calculators/InvestmentMethodology';
export const Route=createLazyFileRoute('/texas-brrrr-calculator')({component:()=> <CalculatorPage eyebrow="Buy, rehab, rent, refinance" title="Texas BRRRR project calculator" description="Model acquisition, rehab costs, refinance proceeds, cash remaining, cash flow and debt coverage with editable Texas property assumptions."><RentalInvestmentCalculator mode="brrrr"/><InvestmentMethodology mode="brrrr"/></CalculatorPage>});