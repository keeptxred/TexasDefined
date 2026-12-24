import { createLazyFileRoute } from '@tanstack/react-router';
import { CalculatorPage } from '@/components/calculators/CalculatorPage';
import { RentalInvestmentCalculator } from '@/components/calculators/RentalInvestmentCalculator';
import { InvestmentMethodology } from '@/components/calculators/InvestmentMethodology';
export const Route=createLazyFileRoute('/texas-rental-property-calculator')({component:()=> <CalculatorPage eyebrow="Rental investment planning" title="Texas rental property cash flow calculator" description="Estimate rental property cash flow, NOI, cap rate, cash-on-cash return and operating debt coverage with editable property-specific Texas assumptions."><RentalInvestmentCalculator mode="rental"/><InvestmentMethodology mode="rental"/></CalculatorPage>});