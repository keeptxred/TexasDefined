import { calculateMonthlyPrincipalInterest } from './mortgage.ts';
export type RentalInputs = {
  price:number; down:number; closing:number; initialRepairs:number; monthlyRent:number; vacancy:number;
  annualTax:number; annualInsurance:number; monthlyHoa:number; monthlyMaintenance:number; monthlyManagement:number; monthlyOther:number; monthlyReserve:number;
  rate:number; term:number; monthlyLoanExtras:number;
};
export type BrrrrInputs = Omit<RentalInputs,'price'|'down'|'closing'|'initialRepairs'|'rate'|'term'> & {
  purchase:number; acquisitionLoan:number; acquisitionClosing:number; rehab:number; holding:number; payoff:number;
  appraised:number; refiLtv:number; refiCosts:number; refiRate:number; refiTerm:number;
};
export type Issue = {field:string;message:string};
const dollarsMax=100_000_000;
const validate=(input:Record<string,number>,percent:string[],terms:string[],positive:string[],required:string[])=>{
 const issues:Issue[]=[];
 for(const field of required){
   const value=input[field];
   const max=percent.includes(field)?100:terms.includes(field)?50:dollarsMax;
   const min=positive.includes(field)||terms.includes(field)?1:0;
   if(!Number.isFinite(value)||(field==='rate'||field==='refiRate')&&value>0&&value<0.0001||value<min||value>max||terms.includes(field)&&!Number.isInteger(value)) issues.push({field,message:`Enter a finite ${terms.includes(field)?'whole-year ':''}value between ${min} and ${max}.`});
 }
 return issues;
};
const ratio=(a:number,b:number)=>b>0?a/b:null;
function operating(i:Pick<RentalInputs,'monthlyRent'|'vacancy'|'annualTax'|'annualInsurance'|'monthlyHoa'|'monthlyMaintenance'|'monthlyManagement'|'monthlyOther'|'monthlyReserve'|'monthlyLoanExtras'>,principal:number,rate:number,term:number,value:number,cash:number){
 const scheduledRent=i.monthlyRent*12;
 const vacancyLoss=scheduledRent*i.vacancy/100;
 const effectiveRent=scheduledRent-vacancyLoss;
 const operatingExpenses=i.annualTax+i.annualInsurance+12*(i.monthlyHoa+i.monthlyMaintenance+i.monthlyManagement+i.monthlyOther);
 const noi=effectiveRent-operatingExpenses;
 const reserves=i.monthlyReserve*12;
 const monthlyPI=calculateMonthlyPrincipalInterest(principal,rate,term);
 const annualDebt=12*(monthlyPI+i.monthlyLoanExtras);
 const cashFlow=noi-reserves-annualDebt;
 const lenderDenominator=monthlyPI+i.monthlyLoanExtras+i.annualTax/12+i.annualInsurance/12+i.monthlyHoa;
 return {scheduledRent,vacancyLoss,effectiveRent,operatingExpenses,noi,reserves,monthlyPI,annualDebt,cashFlow,monthlyCashFlow:cashFlow/12,
 capRate:ratio(noi*100,value),cashOnCash:ratio(cashFlow*100,cash),operatingDscr:ratio(noi,annualDebt),
 afterReserveDscr:ratio(noi-reserves,annualDebt),grossRentToHousing:principal>0?ratio(i.monthlyRent,lenderDenominator):null};
}
export function calculateRental(i:RentalInputs){
 const issues=validate(i,['vacancy','rate'],['term'],['price'],Object.keys(rentalDefaults));
 if(i.down>i.price)issues.push({field:'down',message:'Down payment cannot exceed purchase price.'});
 if(i.down===i.price&&i.monthlyLoanExtras>0)issues.push({field:'monthlyLoanExtras',message:'Do not enter loan charges for an all-cash purchase.'});
 if(issues.length)return {issues,result:null};
 const principal=i.price-i.down,cash=i.down+i.closing+i.initialRepairs;
 const result={...operating(i,principal,i.rate,i.term,i.price,cash),principal,cash};
 const stress=operating({...i,monthlyRent:i.monthlyRent*0.9,vacancy:Math.min(100,i.vacancy+5)},principal,Math.min(100,i.rate+1),i.term,i.price,cash);
 return {issues,result,stress};
}
export function calculateBrrrr(i:BrrrrInputs){
 const issues=validate(i,['vacancy','refiLtv','refiRate'],['refiTerm'],['purchase','appraised'],Object.keys(brrrrDefaults));
 if(i.acquisitionLoan>i.purchase+i.rehab+i.acquisitionClosing+i.holding)issues.push({field:'acquisitionLoan',message:'Loan proceeds cannot exceed modeled acquisition costs.'});
 if(i.acquisitionLoan===0&&i.payoff>0)issues.push({field:'payoff',message:'No acquisition loan is modeled; enter zero payoff or enter actual loan proceeds.'});
 if(i.refiLtv===0&&i.monthlyLoanExtras>0)issues.push({field:'monthlyLoanExtras',message:'No refinance debt is modeled; enter zero recurring loan charges.'});
 if(issues.length)return {issues,result:null};
 const costBasis=i.purchase+i.acquisitionClosing+i.rehab+i.holding;
 const initialCash=costBasis-i.acquisitionLoan;
 const refiPrincipal=i.appraised*i.refiLtv/100;
 const netProceeds=refiPrincipal-i.payoff-i.refiCosts;
 const remainingCash=initialCash-netProceeds;
 const equity=i.appraised-refiPrincipal;
 const result={...operating(i,refiPrincipal,i.refiRate,i.refiTerm,i.appraised,remainingCash),costBasis,initialCash,refiPrincipal,netProceeds,remainingCash,equity,
 costYield:ratio((i.monthlyRent*12*(1-i.vacancy/100)-i.annualTax-i.annualInsurance-12*(i.monthlyHoa+i.monthlyMaintenance+i.monthlyManagement+i.monthlyOther))*100,costBasis)};
 const stressValue=i.appraised*0.9,stressPrincipal=stressValue*i.refiLtv/100;
 const stressNet=stressPrincipal-i.payoff-i.refiCosts;
 const stress={...operating({...i,monthlyRent:i.monthlyRent*0.9,vacancy:Math.min(100,i.vacancy+5)},stressPrincipal,Math.min(100,i.refiRate+1),i.refiTerm,stressValue,initialCash-stressNet),netProceeds:stressNet,remainingCash:initialCash-stressNet};
 return {issues,result,stress};
}
export const rentalDefaults:RentalInputs={price:250000,down:50000,closing:7500,initialRepairs:5000,monthlyRent:2200,vacancy:5,annualTax:5000,annualInsurance:2400,monthlyHoa:0,monthlyMaintenance:100,monthlyManagement:150,monthlyOther:50,monthlyReserve:100,rate:6.5,term:30,monthlyLoanExtras:0};
export const brrrrDefaults:BrrrrInputs={purchase:150000,acquisitionLoan:100000,acquisitionClosing:4500,rehab:40000,holding:8000,payoff:100000,appraised:240000,refiLtv:75,refiCosts:6000,refiRate:6.5,refiTerm:30,monthlyRent:2200,vacancy:5,annualTax:5000,annualInsurance:2400,monthlyHoa:0,monthlyMaintenance:100,monthlyManagement:150,monthlyOther:50,monthlyReserve:100,monthlyLoanExtras:0};
export function parseRentalFields<T extends Record<string,number>>(defaults:T,fields:Record<string,string>):T{
 return Object.fromEntries(Object.keys(defaults).map(k=>[k,typeof fields[k]==='string'&&fields[k].trim()!==''?Number(fields[k]):NaN])) as T;
}