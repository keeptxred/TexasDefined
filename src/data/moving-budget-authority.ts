/** Original illustrative worksheets (not surveyed market prices). Source review: 2026-12-17.
 * The reader supplies actual quotes, costs and circumstances. Never restamp from an HTTP check.
 */
export const movingBudgetSourcesReviewed = 'December 17, 2026';

export type DecisionSource = { name: string; url: string; use: string; witness: string };
export type BudgetScenario = {
  title: string;
  context: string;
  target: { housing: number; transportation: number; utilities: number; insurance: number; food: number; other: number };
  verify: string;
  source: DecisionSource;
};

export const neutralHouseholdBudget = {
  housing: 2200, transportation: 800, utilities: 350, insurance: 450, food: 900, other: 1000,
};

/** Each example tests a different decision; all inputs are hypothetical, not promoted city averages. */
export const localBudgetScenarios = {
  frisco: {
    title: 'Test a lower rent against a longer North Texas commute',
    context: 'Consider a lease that is $200 less per month but requires $200 more in transportation and $50 more for utilities. The advertised rent saving disappears before the household has any other cost changes. Compare the job address using the actual route and parking details; do not assume a Frisco mailing address identifies the utility provider.',
    target: { housing: 2000, transportation: 1000, utilities: 400, insurance: 450, food: 900, other: 1000 },
    verify: 'Ask the landlord or seller for a recent utility bill and verify which charges are bundled. Frisco publishes rates for water, sewer, stormwater and solid waste; its December notice identified new rates effective January 1, 2027. Use the rate schedule applicable to the move date, not an older bill alone.',
    source: { name: 'City of Frisco utility billing', url: 'https://www.friscotexas.gov/133/Utility-Billing', use: 'Check billing terms and rate effective dates for municipal services.', witness: 'Utility Rate Increase' },
  },
  houston: {
    title: 'Compare a commuter express bus with an all-driving budget',
    context: 'In Houston, a household evaluating a move for work downtown or in the Texas Medical Center could price the express bus and a drive to the Park & Ride facility against its existing car commute. In this hypothetical example, $150 more rent and $250 less transportation offset $50 more insurance. Keep the full cost of any vehicle the household still owns; a bus trip alone does not remove car payments or insurance.',
    target: { housing: 2350, transportation: 550, utilities: 350, insurance: 500, food: 900, other: 1000 },
    verify: 'METRO publishes zone-based Park & Ride fares and routes. Choose the actual lot, direction and work schedule, then compare fares, first-mile travel, parking and late-shift alternatives before entering a lower transportation figure.',
    source: { name: 'METRO Park & Ride commuter express', url: 'https://www.ridemetro.org/riding-metro/transit-services/park-and-ride-bus', use: 'Find commuter routes and zones across the Houston region.', witness: 'Park & Ride' },
  },
  austin: {
    title: 'Price a rail or bus commute separately from downtown parking',
    context: 'A household choosing a home farther from the workplace might spend $250 more on housing but reduce its transportation allowance by $325 if a workable transit commute replaces some driving. The example treats higher utility costs of $50 as a separate change. Do not enter savings from selling a car unless that is actually part of the plan.',
    target: { housing: 2450, transportation: 475, utilities: 400, insurance: 450, food: 900, other: 1000 },
    verify: 'CapMetro lists bus and rail access at Park & Ride facilities and distinguishes parking conditions by location. Map the home-to-stop leg, confirm service during your work hours, note where overnight parking is prohibited, and enter the full recurring travel cost, not just the transit fare.',
    source: { name: 'CapMetro Park & Ride facilities', url: 'https://www.capmetro.org/park-ride', use: 'Check station access, parking conditions and service connections.', witness: 'Park & Ride' },
  },
  dallas: {
    title: 'Compare a two-car household with a station-access alternative',
    context: 'A Dallas household weighing a home with usable rail or bus access might enter $300 more housing and $400 less transportation if the change genuinely replaces trips. In this example, $50 more for other recurring costs reduces the overall saving. Make sure the transportation line includes any remaining lease, loan, fuel and maintenance costs before assuming one car is unnecessary.',
    target: { housing: 2500, transportation: 400, utilities: 350, insurance: 450, food: 900, other: 1050 },
    verify: 'DART lists Park & Ride facilities, transit centers and transfer locations where passengers may connect among bus, rail and GoLink services. Test the complete home-to-job journey, including transfers and evening access, instead of assuming every Dallas-area address is served.',
    source: { name: 'DART transit centers and transfer locations', url: 'https://www.dart.org/guide/transit-and-use/transit-centers-and-transfer-locations', use: 'Check the passenger facility and connecting service for each address.', witness: 'Transfer Locations' },
  },
  'fort-worth': {
    title: 'Separate airport-corridor commuting from the housing decision',
    context: 'For a Fort Worth household with a workplace on a feasible TEXRail corridor, test a lease costing $150 less against $75 more transportation to reach the station, $25 more utilities and $50 more other expenses. This leaves the total unchanged. Airport access or rail proximity alone is not evidence that the household can reduce its vehicle count.',
    target: { housing: 2050, transportation: 875, utilities: 375, insurance: 450, food: 900, other: 1050 },
    verify: 'Trinity Metro identifies participating TEXRail parking locations and distinguishes daily commuter parking from longer stays and exceptions at Fort Worth Central Station and DFW Airport Terminal B. Look up the exact station and parking use rather than budgeting free parking everywhere.',
    source: { name: 'Trinity Metro TEXRail service information', url: 'https://ridetrinitymetro.org/about-texrail/', use: 'Check station parking exceptions, service and airport connections.', witness: 'TEXRail' },
  },
  'san-antonio': {
    title: 'Test a family lease with a bus transfer and parking allowance',
    context: 'A San Antonio household considering a different work corridor could compare $100 less rent against $125 more transportation, $25 more utilities and $75 less other recurring costs. This example is intentionally a small net change: it illustrates why moving for rent alone may not improve a household budget when commute and housing details shift together.',
    target: { housing: 2100, transportation: 925, utilities: 375, insurance: 450, food: 900, other: 925 },
    verify: 'VIA lists Park & Ride facilities including Crossroads, Ellis Alley and Stone Oak with connecting routes. Check actual service hours and connections for your destination. If the trip still needs a car connection, retain the vehicle ownership and first-mile costs.',
    source: { name: 'VIA Park & Ride commuting', url: 'https://www.viainfo.net/park-and-ride-commuting/', use: 'Verify facility locations and available transit connections.', witness: 'Crossroads' },
  },
  'el-paso': {
    title: 'Compare fixed-route transit with retained vehicle expenses',
    context: 'An El Paso household might enter $175 less rent and $125 less transportation while allowing $75 more utilities and $25 more other costs. The change is hypothetical and assumes the household keeps all necessary car commitments. Compare the two actual neighborhoods before interpreting the result as money saved.',
    target: { housing: 2025, transportation: 675, utilities: 425, insurance: 450, food: 900, other: 1025 },
    verify: 'Sun Metro publishes fares and pass options that apply to fixed routes and Brio. Compare the fare option for the number of trips the household will really take. Include walking distance, route hours and backup transport; an occasional transit trip does not justify removing all car costs.',
    source: { name: 'Sun Metro fares and passes', url: 'https://sunmetro.net/fares/fares-and-passes', use: 'Verify eligible service and current pass prices.', witness: 'Brio' },
  },
} satisfies Record<string, BudgetScenario>;

type DecisionPanel = { title: string; answer: string; scenario: string; action: string; sources: readonly DecisionSource[] };

const bea: DecisionSource = {
  name: 'BEA regional price parities',
  url: 'https://www.bea.gov/data/prices-inflation/regional-price-parities-state-and-metro-area',
  use: 'Compare regional price levels for the same reference year, not inflation rates or personal expenses.',
  witness: 'Regional Price Parities',
};
const bls: DecisionSource = {
  name: 'BLS Consumer Expenditure Surveys questions and answers',
  url: 'https://www.bls.gov/cex/csxfaqs.htm',
  use: 'Understand why average spending differences do not measure the same basket of goods.',
  witness: 'Consumer Expenditure',
};
const cfpbBudget: DecisionSource = {
  name: 'CFPB Your Money, Your Goals toolkit',
  url: 'https://www.consumerfinance.gov/consumer-tools/educator-tools/your-money-your-goals/toolkit/',
  use: 'Use the spending tracker and week-by-week cash flow budget to check timing.',
  witness: 'cash flow budget',
};
const cfpbLoan: DecisionSource = {
  name: 'CFPB Loan Estimate explainer',
  url: 'https://www.consumerfinance.gov/owning-a-home/loan-estimate/',
  use: 'Compare real loan terms, projected payments, cash to close and costs.',
  witness: 'Loan Estimate',
};
const txdmv: DecisionSource = {
  name: 'TxDMV household goods consumer protection',
  url: 'https://www.txdmv.gov/motorists/consumer-protection/dont-make-a-move',
  use: 'Verify a Texas mover and obtain the written proposal and contract.',
  witness: 'written proposal',
};
const fmcsa: DecisionSource = {
  name: 'FMCSA interstate moving estimates',
  url: 'https://www.fmcsa.dot.gov/consumer-protection/protect-your-move/how-can-i-avoid-unexpected-moving-costs',
  use: 'Understand written estimates and identify included charges for an interstate move.',
  witness: 'Written Estimates',
};
export const movingDecisionPanels = {
  moving: {
    title: 'Compare a move using three separate budgets',
    answer: 'Before choosing between two Texas neighborhoods, build a one-time relocation budget, an ongoing monthly budget and a move-month cash-flow schedule. The cheapest move quote does not necessarily leave the most money each month, while the cheapest monthly rent may require more cash before the first paycheck.',
    scenario: 'Suppose one move requires $7,500 on arrival and the other $5,500, but the first home would leave $250 more unallocated each month. The $2,000 initial difference would take eight unchanged months to offset ($2,000 ÷ $250), before other differences. If a deposit will eventually be returned, show it separately as cash tied up rather than permanent spending.',
    action: 'Create a short list of two actual housing options. Ask employers about start date and pay timing, price both mover options in writing and check the address-specific recurring budget. Use the Texas household budget planner to combine a chosen scenario, and track move-month bill dates separately.',
    sources: [txdmv, fmcsa, cfpbBudget],
  },
  cost: {
    title: 'Use comparable price indexes, then build a real household budget',
    answer: 'The index method scales a spending amount by the target-area index divided by the current-area index. A BEA regional price parity compares price levels for the same year relative to the national level. It is not inflation over time, nor a direct estimate of personal spending. BLS explains that average expenditures vary with income, demographics and preferences and do not directly measure cost-of-living differences.',
    scenario: 'With hypothetical comparable indexes of 100 and 105, $4,000 of monthly spending scales to $4,200 ($4,000 × 105 ÷ 100), or $2,400 more per year. Yet a household that signs a lease costing $300 less and pays $100 more in other costs would instead spend $200 less per month, all else unchanged. Those are separate models, not conflicting measurements.',
    action: 'Leave both indexes at the neutral 100 until you have comparable values from the same release, geography coverage and index family. Move into a local category-by-category calculator for the proposed address, and never treat preset numbers as a Texas cost ranking.',
    sources: [bea, bls],
  },
  movingCost: {
    title: 'Compare itemized estimates without paying twice',
    answer: 'Use the same scope when comparing a household-goods mover, rental truck or hybrid move. For an in-state move, review the TxDMV proposal and contract guidance; for interstate moves, use FMCSA guidance on written estimates and binding versus nonbinding terms. Check which packing, loading, travel, storage and other services are included.',
    scenario: 'A hypothetical written estimate includes transportation and $600 packing for a combined $3,700. Enter $3,700 in the written estimate field and do not add $600 again. If separately paying $500 travel, $300 temporary storage and $1,200 deposits/setup, the subtotal is $5,700; with a user-chosen 10% contingency, cash to plan is $6,270.',
    action: 'Ask each mover to identify its service scope, pickup and delivery assumptions, condition of access, storage terms and payment timing. Maintain a list of refunds/deposits separately so a refundable payment is not confused with permanent expense.',
    sources: [txdmv, fmcsa],
  },
  salaryComparison: {
    title: 'Separate equivalent purchasing power from a job-offer decision',
    answer: 'Comparing a salary by regional price levels is a rough same-basket conversion, not a local wage survey. Use indexes from the same BEA release and comparable geography. The output says nothing about after-tax income, health coverage, retirement match, overtime prospects or the exact rent you can secure.',
    scenario: 'With a hypothetical $80,000 salary and indexes of 100 and 110, a comparable gross salary is $88,000. A hypothetical 2026 offer of $90,000 is not automatically better: if monthly take-home increases $330 while recurring obligations increase $450, the household would have $120 less unallocated per month.',
    action: 'Enter the actual offer and compare two independently constructed monthly budgets. Request a benefits deduction estimate from both employers and test the relocation cash requirements before accepting or rejecting an offer on a cost index alone.',
    sources: [bea, cfpbBudget],
  },
  salary: {
    title: 'Reconcile the annual estimate with the actual pay period',
    answer: 'The 2026 model estimates an annual federal tax liability, not a payroll withholding calculation. Its payroll-tax wage base represents one earner. When two spouses earn wages, the Social Security wage cap applies separately to each; the result cannot precisely model two jobs or two earners by entering one combined salary. The pre-tax input reduces federal income subject to tax but assumes the gross amount is still subject to employee FICA.',
    scenario: 'For timing only, suppose annual take-home in a hypothetical scenario is $60,000: $5,000 averaged per month is not the same as a biweekly check of $2,307.69 ($60,000 ÷ 26). Some months then have two paychecks, about $4,615.38, and others have three. A move arriving before payday needs the actual cash-flow schedule.',
    action: 'For a new job that has not paid wages yet, ask payroll for its deduction and pay-date schedule. Once you have current paystubs, use the IRS withholding estimator for eligible circumstances. Do not use 2026 tax rates for a later tax year without checking the IRS and SSA sources.',
    sources: [
      { name: 'IRS 2026 tax inflation adjustments', url: 'https://www.irs.gov/newsroom/working-families-tax-cuts-individuals-and-workers', use: 'Verify the 2026 filing-status deductions and brackets.', witness: 'Tax year 2026' },
      { name: 'SSA 2026 Social Security fact sheet', url: 'https://www.ssa.gov/cola/factsheets/2026.html', use: 'Verify the dated wage base and contribution rates.', witness: '184,500' },
      { name: 'IRS withholding estimator FAQs', url: 'https://www.irs.gov/individuals/tax-withholding-estimator-faqs', use: 'Understand what the estimator can and cannot model before using it.', witness: 'withholding' },
    ],
  },
  budget: {
    title: 'Catch a cash-flow shortfall hidden by a positive monthly balance',
    answer: 'An averaged monthly budget measures total income minus expenses and planned reserves. It does not guarantee that enough cash is available on the day a bill is due. CFPB offers separate spending-tracker and cash-flow worksheets to organize the timing of inflows and obligations.',
    scenario: 'A hypothetical household receives $2,500 on the 15th and $2,500 on the last day of the month. It expects $4,600 total monthly expenses and planned savings, leaving $400 unallocated. If rent of $1,700 arrives on the 1st, it still needs enough money carried into that month to cover the due date before payday. The monthly surplus alone does not prove it can pay rent on time.',
    action: 'Enter irregular annual bills as monthly reserves only once, then schedule each real due date independently. Verify automatic payment timing and use the planner’s printable output alongside a weekly cash-flow schedule, rather than relying on a positive monthly total alone.',
    sources: [cfpbBudget],
  },
  rentBuy: {
    title: 'Test an early move and transaction costs before choosing a horizon',
    answer: 'Compare renting and buying over the same expected stay. The owner model includes transaction costs and net equity; equity is not the same as spendable cash while you still own the property. CFPB explicitly highlights the uncertainty in future growth assumptions used by rent-versus-buy calculators.',
    scenario: 'A hypothetical $300,000 home with assumed buyer costs of 3% and seller costs of 6% at an unchanged resale price would have $9,000 + $18,000 = $27,000 of transaction costs. Over a three-year stay, that is $750 per month equivalent before interest, maintenance, insurance, taxes, HOA or rent comparison. The percentages are chosen for arithmetic, not current quotes.',
    action: 'Run short, intended and longer stays with separate flat-price and other appreciation assumptions. Obtain actual buyer-side Loan Estimates and seller-cost information from qualified professionals. The model does not include investment returns on unused cash or every tax effect.',
    sources: [
      { name: 'CFPB deciding whether to buy', url: 'https://www.consumerfinance.gov/owning-a-home/prepare/consider-whether-its-the-right-time-for-you-to-buy/', use: 'Review the role of time horizon and uncertain future economic assumptions.', witness: 'renting vs. buying' },
      cfpbLoan,
    ],
  },
  affordability: {
    title: 'Find the tighter ratio, then test actual cash needed to buy',
    answer: 'The planner first limits monthly housing by both a chosen housing-to-income ratio and a total-debt ratio. It subtracts entered non-housing debts from the total-debt allowance and reserves taxes, insurance and HOA before solving the loan payment. CFPB’s affordability steps similarly ask buyers to account for monthly ownership expenses, not just principal and interest.',
    scenario: 'Hypothetical gross income of $8,000 per month with selected 28% housing and 36% total-debt limits allows $2,240 and $2,880 respectively. If existing monthly debt is $900, the total-debt route leaves $1,980 for housing, which is lower. With $600 assumed taxes, insurance and HOA, the remaining principal-and-interest budget is $1,380. These ratios are adjustable planning assumptions, not lending rules.',
    action: 'Review a real Loan Estimate and identify final cash to close, separate ownership expenses and available reserves. Check housing costs against expected take-home income and maintenance rather than treating a ratio-constrained home price as permission to borrow.',
    sources: [
      { name: 'CFPB decide how much to spend on a home', url: 'https://www.consumerfinance.gov/owning-a-home/prepare/decide-how-much-you-want-spend/', use: 'Verify steps for accounting for monthly ownership and other costs.', witness: 'monthly' },
      cfpbLoan,
    ],
  },
} satisfies Record<string, DecisionPanel>;
