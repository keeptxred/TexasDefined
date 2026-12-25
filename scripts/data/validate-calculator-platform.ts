import assert from 'node:assert/strict';
import fs from 'node:fs';
import { AFFORDABILITY_LOAN_TERMS, calculateAffordability, normalizeAffordabilityTermYears } from '../../src/lib/financial/affordability.ts';
import { BUDGET_GROUPS, calculateHouseholdBudget, createBudgetDefaults, migrateLegacyBudget, sanitizeBudget, createBudgetCsv, createBudgetShareQuery } from '../../src/lib/financial/budget-planner.ts';
import { calculateClosingCosts } from '../../src/lib/financial/closing-costs.ts';
import { calculateHomeownershipCost } from '../../src/lib/financial/homeownership.ts';
import { calculateMortgage, calculateMonthlyPrincipalInterest, calculateRefinance } from '../../src/lib/financial/mortgage.ts';
import { calculateCategoryBudgetComparison, calculateCostOfLiving, calculateMovingBudget, calculateSalaryComparison, calculateFederalPaycheck2026, calculateGrossSalaryNeeded2026, calculateHomeInsurance, calculateUtilities } from '../../src/lib/financial/planning.ts';
import { calculateHomesteadSavings, calculatePropertyTax, calculateSpecialDistrictImpact } from '../../src/lib/financial/property-tax.ts';
import { localBudgetScenarios, movingDecisionPanels, neutralHouseholdBudget } from '../../src/data/moving-budget-authority.ts';
import { estimateRentVsBuy } from '../../src/lib/rent-vs-buy.ts';

const close = (actual: number, expected: number, tolerance = 0.01, label = 'value') => {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${label}: expected ${expected}, got ${actual}`);
};

close(calculateMonthlyPrincipalInterest(320000, 6.5, 30), 2022.6176751774892, 0.000001, 'golden mortgage P&I');
close(calculateMonthlyPrincipalInterest(120000, 0, 10), 1000, 0.000001, 'zero-rate mortgage');

const mortgage = calculateMortgage({
  homePrice: 400000,
  downPayment: 80000,
  annualRatePercent: 6.5,
  termYears: 30,
  propertyTaxRatePercent: 2,
  annualInsurance: 3000,
  monthlyPmi: 0,
  monthlyHoa: 100,
});
close(mortgage.loanAmount, 320000, 0.001, 'loan amount');
close(mortgage.monthlyPrincipalInterest, 2022.6176751774892, 0.000001, 'mortgage engine P&I');
close(mortgage.monthlyPropertyTax, 666.6666666667, 0.000001, 'property tax');
close(mortgage.monthlyHousingPayment, 3039.2843418442, 0.000001, 'housing payment');
assert.equal(mortgage.amortization.length, 360, '30-year mortgage should have 360 scheduled rows without extra principal');
const allInMortgage = calculateMortgage({ homePrice: 400000, downPayment: 80000, annualRatePercent: 6.5, termYears: 30, propertyTaxRatePercent: 2, annualInsurance: 3000, monthlyHoa: 100, monthlyUtilities: 350, monthlyMaintenance: 400, monthlyPool: 150, monthlyLandscaping: 100, monthlyOther: 75, extraMonthlyPrincipal: 200 });
close(allInMortgage.monthlyOwnershipCost - allInMortgage.monthlyHousingPayment, 1275, 0.001, 'all-in recurring ownership extras');
close(mortgage.amortization.at(-1)?.endingBalance ?? -1, 0, 0.01, 'ending mortgage balance');

const invalid = calculateMortgage({ homePrice: 300000, downPayment: 350000, annualRatePercent: 6, termYears: 30 });
assert.ok(invalid.issues.some((issue) => issue.field === 'downPayment'), 'down payment above price must be reported');
assert.equal(invalid.loanAmount, 0, 'invalid oversized down payment must never create negative principal');

const rentBuy = estimateRentVsBuy({
  monthlyRent: 2200,
  annualRentGrowthRate: 3,
  monthlyRentersInsurance: 25,
  homePrice: 400000,
  downPayment: 80000,
  mortgageRate: 6.5,
  loanTermYears: 30,
  propertyTaxRate: 2,
  annualHomeInsurance: 3000,
  annualMaintenanceRate: 1,
  monthlyHoa: 100,
  buyerClosingCostRate: 3,
  sellerClosingCostRate: 6,
  comparisonYears: 7,
  annualAppreciationRate: 3,
});
close(rentBuy.monthlyPrincipalInterest, mortgage.monthlyPrincipalInterest, 0.000001, 'cross-calculator mortgage consistency');

const affordability = calculateAffordability({ annualIncome: 120000, monthlyDebt: 800, downPayment: 60000, annualRatePercent: 6.5, monthlyTaxesInsuranceHoa: 900, maxHousingRatioPercent: 28, maxTotalDebtRatioPercent: 36 });
close(affordability.grossMonthlyIncome, 10000, 0.001, 'gross monthly income');
close(affordability.housingBudget, 2800, 0.001, 'housing budget');
close(affordability.principalInterestBudget, 1900, 0.001, 'affordability P&I budget');
assert.equal(affordability.bindingConstraint, 'housing-ratio');
const termFixture = {annualIncome:120000,monthlyDebt:800,downPayment:60000,annualRatePercent:6.5,monthlyTaxesInsuranceHoa:900,maxHousingRatioPercent:28,maxTotalDebtRatioPercent:36};
const terms = AFFORDABILITY_LOAN_TERMS.map(termYears=>calculateAffordability({...termFixture,termYears}));
assert.deepEqual(AFFORDABILITY_LOAN_TERMS,[15,20,30]);
assert.equal(terms[2].possibleHomePrice,affordability.possibleHomePrice,'legacy 30-year default unchanged');
assert.ok(terms[0].possibleHomePrice<terms[1].possibleHomePrice && terms[1].possibleHomePrice<terms[2].possibleHomePrice,'shorter fixed term must reduce price under same rate and monthly budget');
for (const [i,term] of AFFORDABILITY_LOAN_TERMS.entries()) { close(calculateMonthlyPrincipalInterest(terms[i].loanAmount,6.5,term),1900,0.000001,'term-specific inverse P&I'); assert.equal(terms[i].housingBudget,2800); assert.equal(normalizeAffordabilityTermYears(term),term); close(calculateAffordability({...termFixture,annualRatePercent:0,termYears:term}).loanAmount,1900*term*12,0.000001,'zero rate term'); }
for (const bad of [undefined,null,0,14,18,31,Infinity,NaN,'15']) assert.equal(normalizeAffordabilityTermYears(bad),30,'invalid shared/restored term defaults to 30');
const affordabilityUi = fs.readFileSync('src/components/calculators/TexasPlanningCalculators.tsx','utf8');
const affordabilityFramework = fs.readFileSync('src/components/property/PropertyCalculatorFramework.tsx','utf8');
assert.ok(affordabilityUi.includes('termYears: state.years,\n    monthlyTaxesInsuranceHoa: state.taxInsurance'));
assert.ok(affordabilityUi.includes('restoreMissingDefaults={AFFORDABILITY_RESTORE_MISSING}') && affordabilityUi.includes('const AFFORDABILITY_RESTORE_MISSING = { years: 30 }'));
assert.ok(affordabilityUi.includes('sanitizeAffordabilityState(readCalculatorStateFromUrl(AFFORDABILITY_DEFAULTS))'));
assert.ok(affordabilityFramework.includes('const restored = { ...state, ...restoreMissingDefaults }'));
const debtConstrained = calculateAffordability({ annualIncome: 120000, monthlyDebt: 1800, downPayment: 60000, annualRatePercent: 6.5, monthlyTaxesInsuranceHoa: 900, maxHousingRatioPercent: 28, maxTotalDebtRatioPercent: 36 });
close(debtConstrained.housingBudget, 1800, 0.001, 'total-debt constrained housing budget');
assert.equal(debtConstrained.bindingConstraint, 'total-debt-ratio');

const closing = calculateClosingCosts({ salePrice: 400000, buyerCostPercent: 3, sellerCostPercent: 7, sellerCredits: 2000 });
assert.deepEqual({ buyer: closing.buyerCostsAfterCredits, seller: closing.sellerCostsIncludingCredits, proceeds: closing.sellerProceedsBeforeLoanPayoff }, { buyer: 10000, seller: 30000, proceeds: 370000 });

const ownership = calculateHomeownershipCost({ mortgage: 2400, propertyTaxes: 700, insurance: 250, hoa: 100, maintenance: 400, utilities: 350, pool: 150 });
assert.equal(ownership.monthly, 4350);
assert.equal(ownership.annual, 52200);

const paycheck = calculateFederalPaycheck2026({ annualGrossSalary: 90000, filingStatus: 'single', preTaxRetirementBenefitsPercent: 6 });
assert.equal(paycheck.taxYear, 2026);
close(paycheck.taxableIncome, 68500, 0.001, '2026 federal taxable income');
close(paycheck.federalIncomeTax, 9782, 0.001, '2026 federal income tax');
close(paycheck.socialSecurity, 5580, 0.001, '2026 Social Security');
close(paycheck.medicare, 1305, 0.001, '2026 Medicare');
close(paycheck.annualTakeHome, 67933, 0.001, '2026 annual take-home');

close(calculatePropertyTax(400000, 2.1), 8400, 0.001, 'shared property-tax engine');

const mudImpact = calculateSpecialDistrictImpact({ taxableValue: 400000, ratePercent: .75, years: 10 });
assert.deepEqual(mudImpact, { annual: 3000, monthly: 250, fiveYearSimple: 15000, horizonSimple: 30000, years: 10 });
const homestead = calculateHomesteadSavings({ homeValue: 400000, schoolRatePercent: 1, otherRatePercent: 1.2, schoolExemption: 140000, otherExemption: 0 });
close(homestead.annualSavings, 1400, 0.001, 'homestead annual savings');

const categoryBudget = calculateCategoryBudgetComparison({ housing: 2000, utilities: 300 }, { housing: 2300, utilities: 350 });
assert.deepEqual(categoryBudget, { currentMonthly: 2300, targetMonthly: 2650, monthlyDifference: 350, annualDifference: 4200 });

// Editorial examples must remain reproducible with the same public calculator engines.
const exampleDeltas = { frisco: 50, houston: -50, austin: -25, dallas: -50, 'fort-worth': 0, 'san-antonio': -25, 'el-paso': -200 };
assert.deepEqual(Object.keys(localBudgetScenarios).sort(), Object.keys(exampleDeltas).sort());
assert.equal(new Set(Object.values(localBudgetScenarios).map(({ source }) => source.url)).size, 7);
assert.equal(new Set(Object.values(localBudgetScenarios).map(({ title }) => title)).size, 7);
for (const [slug, scenario] of Object.entries(localBudgetScenarios)) {
  const comparison = calculateCategoryBudgetComparison(neutralHouseholdBudget, scenario.target);
  assert.equal(comparison.currentMonthly, 5700);
  assert.equal(comparison.monthlyDifference, exampleDeltas[slug as keyof typeof exampleDeltas], slug);
  assert.equal(comparison.annualDifference, comparison.monthlyDifference * 12, slug);
  assert.match(scenario.source.url, /^https:\/\//);
  assert.ok(scenario.verify.length > 80);
}
const decisionRoutes = {
  moving: 'moving-to-texas', cost: 'texas-cost-of-living-calculator', movingCost: 'texas-moving-cost-calculator',
  salaryComparison: 'texas-salary-comparison-by-city', salary: 'texas-salary-calculator',
  budget: 'texas-budget-planner', rentBuy: 'texas-rent-vs-buy-calculator', affordability: 'texas-home-affordability-calculator',
};
assert.equal(new Set(Object.values(movingDecisionPanels).map(({ title }) => title)).size, 8);
assert.deepEqual(Object.keys(movingDecisionPanels).sort(), Object.keys(decisionRoutes).sort());
for (const [topic, panel] of Object.entries(movingDecisionPanels)) {
  const surface = fs.readFileSync('src/routes/' + decisionRoutes[topic as keyof typeof decisionRoutes] + '.lazy.tsx', 'utf8');
  assert.ok(surface.includes('MovingBudgetEvidence topic="' + topic + '"'), topic);
  for (const source of panel.sources) {
    assert.match(source.url, /^https:\/\//);
    assert.ok(source.witness.length > 5 && source.use.length > 20);
  }
}
assert.deepEqual(calculateCostOfLiving({ currentMonthlySpending: 4000, currentAreaIndex: 100, targetAreaIndex: 105 }), { equivalentMonthly: 4200, monthlyDifference: 200, annualDifference: 2400 });
assert.equal(calculateSalaryComparison({ salary: 80000, currentIndex: 100, targetIndex: 110 }).equivalentSalary, 88000);
assert.equal(calculateSalaryComparison({ salary: 80000, currentIndex: 100, targetIndex: 100 }).difference, 0);
const writtenMovingExample = calculateMovingBudget({distanceMiles: 500, bedrooms: 3, writtenEstimate: 3700, packing: 0, travelLodging: 500, storage: 300, depositsSetup: 1200, contingencyPercent: 10});
assert.equal(writtenMovingExample.usesWrittenEstimate, true);
assert.equal(writtenMovingExample.subtotal, 5700);
assert.equal(writtenMovingExample.total, 6270);
const affordabilityExample = calculateAffordability({annualIncome: 96000, monthlyDebt: 900, downPayment: 40000, annualRatePercent: 6.5, termYears: 30, monthlyTaxesInsuranceHoa: 600, maxHousingRatioPercent: 28, maxTotalDebtRatioPercent: 36});
assert.equal(affordabilityExample.housingBudget, 1980);
assert.equal(affordabilityExample.principalInterestBudget, 1380);

const salaryNeeded = calculateGrossSalaryNeeded2026({ annualTakeHomeTarget: 67933, filingStatus: 'single', preTaxRetirementBenefitsPercent: 6 });
close(salaryNeeded.grossSalary, 90000, 0.01, 'inverse 2026 salary-needed consistency');

const insurance = calculateHomeInsurance({ replacementCost: 432800, windFloodAdditions: 0, deductibleDiscountCredit: 0 });
assert.equal(insurance.sourceYear, 2025);
close(insurance.normalizedBaseline, 3489, 0.001, 'TDI-normalized insurance baseline');

const utilities = calculateUtilities({ electricity: 190, waterSewer: 85, naturalGas: 45, internet: 75, trash: 35 });
assert.equal(utilities.monthly, 430);
assert.equal(utilities.annual, 5160);

const refinance = calculateRefinance({ balance: 300000, currentRatePercent: 7, newRatePercent: 6, newTermYears: 30, closingCosts: 7000 });
close(refinance.currentPayment, calculateMonthlyPrincipalInterest(300000, 7, 30), 0.000001, 'refinance current payment consistency');
close(refinance.newPayment, calculateMonthlyPrincipalInterest(300000, 6, 30), 0.000001, 'refinance new payment consistency');

const componentFiles = [
  'src/components/calculators/TexasPlanningCalculators.tsx',
  'src/components/calculators/TexasHomeFinanceCalculators.impl.tsx',
  'src/components/calculators/OfficialMortgageCalculator.tsx',
  'src/components/calculators/OfficialHomeownershipCostCalculator.tsx',
  'src/components/calculators/MovingCostCalculator.tsx',
  'src/components/calculators/LocalSalaryNeededPage.tsx',
  'src/components/calculators/LocalCostOfLivingPage.tsx',
  'src/routes/texas-mud-tax-impact-calculator.tsx',
  'src/routes/texas-homestead-savings-calculator.tsx',
  'src/routes/decide.property-taxes.lazy.tsx',
];
for (const file of componentFiles) {
  const source = fs.readFileSync(file, 'utf8');
  assert.ok(source.includes('CalculatorActions'), `${file} must expose save/restore/share/print/reset actions`);
}
const planningSource = fs.readFileSync('src/components/calculators/TexasPlanningCalculators.tsx', 'utf8');
const financeSource = fs.readFileSync('src/components/calculators/TexasHomeFinanceCalculators.impl.tsx', 'utf8');
assert.ok(planningSource.includes('currentIndex: 100, texasIndex: 100'), 'index defaults must be neutral, not unsupported market figures');
assert.ok(financeSource.includes('currentIndex:100,targetIndex:100'), 'salary comparison defaults must be neutral');
const localBudgetSource = fs.readFileSync('src/components/calculators/LocalCostOfLivingPage.tsx', 'utf8');
assert.ok(localBudgetSource.includes('setCurrentBudget({ ...initialBudget }); setTargetBudget({ ...scenario.target });'), 'local worked example must populate the actual calculator');
assert.ok(localBudgetSource.includes('calculateCategoryBudgetComparison(initialBudget, scenario.target)'), 'local worksheet must use shared arithmetic');
assert.ok(!planningSource.includes('Math.pow(1 + monthlyRate'), 'planning calculator components must not implement mortgage amortization math');
assert.ok(!financeSource.includes('Math.pow(1+m'), 'finance calculator components must not implement duplicate mortgage math');
assert.ok(fs.readFileSync('src/components/property/PropertyCalculatorFramework.tsx', 'utf8').includes('BreakdownTable'), 'shared framework must include detailed breakdown tables');
const frameworkSource = fs.readFileSync('src/components/property/PropertyCalculatorFramework.tsx', 'utf8');
assert.ok(frameworkSource.includes('BreakdownChart'), 'shared framework must include visual breakdowns');
assert.ok(frameworkSource.includes('breakdownClasses'), 'visual breakdowns must distinguish categories instead of rendering one undifferentiated bar');

const mortgageComponentSource = fs.readFileSync('src/components/calculators/OfficialMortgageCalculator.tsx', 'utf8');
const mortgageFrameworkImport = mortgageComponentSource.match(/import\s*\{([\s\S]*?)\}\s*from '@\/components\/property\/PropertyCalculatorFramework';/)?.[1] ?? '';
assert.match(mortgageFrameworkImport, /\bBreakdownChart\b/, 'OfficialMortgageCalculator must import BreakdownChart before rendering it');
assert.ok(mortgageComponentSource.includes('<BreakdownChart items={housingBreakdown}/>'), 'OfficialMortgageCalculator must render the shared mortgage breakdown chart');


const budgetBaseline = calculateHouseholdBudget(createBudgetDefaults());
close(budgetBaseline.income, 7000, .001, 'example budget take-home income');
close(budgetBaseline.expenses, 5250, .001, 'example budget expenses excluding savings');
close(budgetBaseline.savings, 700, .001, 'savings shown outside expenses');
close(budgetBaseline.remaining, 1050, .001, 'example budget remaining');
close(budgetBaseline.savingsPercent, 10, .001, 'savings percent of income');
close(budgetBaseline.annualRemaining, 12600, .001, '12-month no-growth projection');
const debtGroup = BUDGET_GROUPS.find(group => group.id === 'debt');
assert.ok(debtGroup && /not already counted as purchases/.test(debtGroup.description), 'credit card amounts must warn about double counting');
assert.ok(debtGroup.fields.some(field => field.key === 'creditCards' && /Existing credit-card debt repayments/.test(field.label)), 'credit-card input must be explicitly limited to existing debt');
const withoutCardDebt = calculateHouseholdBudget({ ...createBudgetDefaults(), creditCards: 0 });
close(withoutCardDebt.expenses, 4900, .001, 'removing card debt payment removes only that amount');
close(withoutCardDebt.remaining, 1400, .001, 'removing card debt payment preserves remaining math');
const annualBillBudget = calculateHouseholdBudget(sanitizeBudget({ annualTravel: 1200, annualPropertyTax: 2400 }, Object.fromEntries(Object.keys(createBudgetDefaults()).map(key => [key, 0])) as ReturnType<typeof createBudgetDefaults>));
close(annualBillBudget.expenses, 300, .001, 'annual expenses converted to monthly reserve');
const unsafeBudget = sanitizeBudget({ pay: -500, housingPayment: -10, otherExpenses: Infinity, extraIncome: 'not-a-number' });
assert.equal(unsafeBudget.pay, 0, 'negative income is rejected');
assert.equal(unsafeBudget.housingPayment, 0, 'negative expenses are rejected');
assert.equal(unsafeBudget.otherExpenses, 0, 'non-finite amounts are rejected');
assert.equal(unsafeBudget.extraIncome, 0, 'invalid shared URL values are rejected');
assert.ok(Number.isFinite(calculateHouseholdBudget(unsafeBudget).remaining), 'budget must stay finite');
const oldBudget = migrateLegacyBudget({ income: 4500, housing: 1800, transport: 400, food: 600, utilities: 300, debt: 100, savings: 500, other: 50 });
const oldTotals = calculateHouseholdBudget(oldBudget);
close(oldTotals.income, 4500, .001, 'legacy take-home migration');
close(oldTotals.expenses, 3250, .001, 'legacy inputs never double count illustrative defaults');
close(oldTotals.savings, 500, .001, 'legacy savings migration');
close(oldTotals.remaining, 750, .001, 'legacy remaining migration');
assert.ok(fs.readFileSync('src/components/calculators/TexasBudgetPlanner.tsx', 'utf8').includes('shareApproved'), 'budget share URL requires explicit acknowledgement');
assert.ok(fs.readFileSync('src/routes/texas-budget-planner.lazy.tsx', 'utf8').includes('TexasBudgetPlanner'), 'budget route must use detailed planner');


const budgetUxSource = fs.readFileSync('src/components/calculators/TexasBudgetPlanner.tsx', 'utf8');
assert.ok(budgetUxSource.includes("setBudget(sanitizeBudget(JSON.parse(readSaved(BUDGET_STORAGE_KEY)!)))"), 'saved v3 budget auto-restores after a reload');
assert.ok(budgetUxSource.includes('#budget-print-details { display: block !important; }'), 'itemized entries must be visible on printed budget');
assert.ok(budgetUxSource.includes('Detailed monthly budget'), 'print view must include detailed entries');
assert.ok(budgetUxSource.includes('createBudgetCsv(budget)'), 'CSV download must use tested serializer');
assert.ok(budgetUxSource.includes('createBudgetShareQuery(budget)'), 'share action must use tested serializer');
assert.ok(budgetUxSource.includes('Review $0 categories before relying on your remaining balance.'), 'zero-value categories must be called out before displaying spendable remainder');
assert.ok(budgetUxSource.includes("group.monthly === 0"), 'zero category review must respond to actual current budget totals');
const budgetRouteSource = fs.readFileSync('src/routes/texas-budget-planner.lazy.tsx', 'utf8');
assert.ok(budgetRouteSource.includes("title: 'What your Texas household budget can show'"), 'budget-specific summary must replace generic calculator copy');
assert.ok(budgetRouteSource.includes('Credit-card debt</strong>'), 'methodology must address card payment duplication');
assert.ok(fs.readFileSync('src/data/budget-planner-faqs.ts', 'utf8').includes('How can I avoid counting credit-card purchases twice?'), 'credit card FAQ and schema should describe correct accounting');
const sampleBudget = createBudgetDefaults();
const sampleCsv = createBudgetCsv(sampleBudget);
assert.ok(sampleCsv.startsWith('"Category","Item","Entered USD","Period","Monthly USD"' + String.fromCharCode(13, 10)), 'CSV must contain quoted headers and CRLF line endings');
assert.ok(sampleCsv.includes('"Total","Monthly expenses and bill reserves","","monthly","5250.00"'), 'CSV must distinguish expenses from savings');
assert.ok(sampleCsv.includes('"Total","Monthly savings allocations","","monthly","700.00"'), 'CSV must include savings as a separate total');
assert.ok(sampleCsv.includes('"Total","Remaining after allocations","","monthly","1050.00"'), 'CSV remaining must agree with calculator');
const annualCsv = createBudgetCsv(sanitizeBudget({ annualTravel: 1200 }));
assert.ok(annualCsv.includes('"Travel, gifts and seasonal spending","1200","annual","100.00"'), 'annual CSV entries must be converted to monthly reserves');
const shareQuery = createBudgetShareQuery({ ...sampleBudget, secretNote: 'DO_NOT_EXPORT' } as typeof sampleBudget);
assert.ok(!shareQuery.includes('DO_NOT_EXPORT') && !shareQuery.includes('secretNote'), 'shared budget must whitelist financial field keys');
assert.deepEqual(sanitizeBudget(JSON.parse(new URLSearchParams(shareQuery).get('b3') ?? '{}')), sampleBudget, 'shared URL must round trip the budget without changing entries');

console.log('Calculator platform validation passed: golden math, edge cases, cross-calculator consistency, universal actions, and shared breakdown components.');
