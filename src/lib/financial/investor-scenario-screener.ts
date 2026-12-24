import {calculateRental,rentalDefaults,parseRentalFields,type RentalInputs} from './rental-investment.ts';
export const fieldNames=Object.keys(rentalDefaults) as (keyof RentalInputs)[];
export const headers=['scenario','county',...fieldNames];
export const MAX_ROWS=100, MAX_TEXT=100_000;
const cleanText=(s:string)=>s.trim().length<=80&&!/[\r\n\t\x00-\x1f]/.test(s);
export function csvRow(line:string):string[]|null{
 const result:string[]=[];let cell='',quoted=false,closed=false;
 for(let i=0;i<line.length;i++){
  const c=line[i];
  if(quoted){if(c==='"'){if(line[i+1]==='"'){cell+='"';i++}else{quoted=false;closed=true}}else cell+=c}
  else if(c===','){result.push(cell);cell='';closed=false}
  else if(c==='"'&&cell===''&&!closed)quoted=true;
  else if(c==='"'||closed)return null;
  else cell+=c;
 }
 if(quoted)return null;result.push(cell);return result;
}
export type Scenario={id:number;scenario:string;county:string;input:RentalInputs;grossYield:number;noi:number;monthlyCashFlow:number;capRate:number|null;cashOnCash:number|null;operatingDscr:number|null};
export type ParseResult={rows:Scenario[];errors:string[]};
export function parseScreeningCsv(text:string):ParseResult{
 const rows:Scenario[]=[],errors:string[]=[];
 if(text.length>MAX_TEXT)return {rows,errors:['Input exceeds 100,000 characters; use a smaller scenario file.']};
 const lines=text.replace(/^\uFEFF/,'').split(/\r?\n/).filter(x=>x.trim()!=='');
 if(!lines.length)return {rows,errors:['Enter the template header and at least one scenario.']};
 const head=csvRow(lines[0]);
 if(!head||head.length!==headers.length||!headers.every((k,i)=>head[i]===k))return {rows,errors:['Use the exact template header in the shown order; do not add address or personal-information columns.']};
 if(lines.length-1>MAX_ROWS)return {rows,errors:[`Limit the file to ${MAX_ROWS} scenario rows.`]};
 for(let index=1;index<lines.length;index++){
  const record=csvRow(lines[index]);const n=index+1;
  if(!record||record.length!==headers.length){errors.push(`Row ${n}: malformed CSV or wrong number of fields.`);continue}
  const [scenario,county,...values]=record;
  if(!scenario.trim()||!cleanText(scenario)||!cleanText(county)){errors.push(`Row ${n}: give a short nonpersonal scenario label and optional county.`);continue}
  if(values.some(v=>v.trim()!==''&&!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(v.trim()))){errors.push(`Row ${n}: enter plain decimal numbers without currency symbols or separators.`);continue}
  const input=parseRentalFields(rentalDefaults,Object.fromEntries(fieldNames.map((k,i)=>[k,values[i]])));
  const calc=calculateRental(input);
  if(!calc.result){errors.push(`Row ${n}: ${calc.issues.map(i=>i.field+' '+i.message).join(' ')}`);continue}
  const r=calc.result;
  rows.push({id:n,scenario:scenario.trim(),county:county.trim(),input,grossYield:r.scheduledRent*100/input.price,noi:r.noi,monthlyCashFlow:r.monthlyCashFlow,capRate:r.capRate,cashOnCash:r.cashOnCash,operatingDscr:r.operatingDscr});
 }
 if(!rows.length&&!errors.length)errors.push('Enter at least one scenario after the header.');
 return {rows,errors};
}
export const template=headers.join(',')+'\n';
const examples=[{scenario:'Example A',county:'Example only',input:rentalDefaults},{scenario:'Example B',county:'Example only',input:{...rentalDefaults,price:200000,down:40000,monthlyRent:1800,annualTax:4000}}];
export const exampleCsv=template+examples.map(row=>[row.scenario,row.county,...fieldNames.map(k=>row.input[k])].join(',')).join('\n');
export type SortKey='grossYield'|'noi'|'monthlyCashFlow'|'capRate'|'cashOnCash'|'operatingDscr'|'price';
export type Filters={query:string;minGrossYield:number|null;minCashFlow:number|null;minDscr:number|null;maxPrice:number|null;sort:SortKey;ascending:boolean};
export function screenScenarios(rows:Scenario[],f:Filters){
 const q=f.query.trim().toLowerCase();
 const value=(x:Scenario)=>f.sort==='price'?x.input.price:x[f.sort];
 return rows.filter(x=>(!q||[x.scenario,x.county].some(s=>s.toLowerCase().includes(q)))&&(f.minGrossYield===null||x.grossYield>=f.minGrossYield)&&(f.minCashFlow===null||x.monthlyCashFlow>=f.minCashFlow)&&(f.minDscr===null||x.operatingDscr!==null&&x.operatingDscr>=f.minDscr)&&(f.maxPrice===null||x.input.price<=f.maxPrice)).sort((a,b)=>{
  const x=value(a),y=value(b);
  if(x===null)return y===null?a.id-b.id:1;if(y===null)return -1;
  return (f.ascending?x-y:y-x)||a.id-b.id;
 });
}
const escape=(s:string)=>'"'+s.replace(/"/g,'""')+'"';
const safe=(s:string)=>escape(/^[=+@\-]/.test(s.trim())?"'"+s:s);
export function exportScreened(rows:Scenario[]){
 return ['Scenario,County,Purchase price,Gross yield percent,Annual NOI,Monthly cash flow,Cap rate percent,Cash-on-cash percent,Operating DSCR',...rows.map(x=>[safe(x.scenario),safe(x.county),x.input.price,x.grossYield,x.noi,x.monthlyCashFlow,x.capRate??'',x.cashOnCash??'',x.operatingDscr??''].join(','))].join('\r\n');
}
