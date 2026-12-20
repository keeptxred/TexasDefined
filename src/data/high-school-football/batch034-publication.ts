import { BATCH034_FIRST_FIVE_PUBLICATION as first } from './batch034-first-five-publication.ts';
import { BATCH034_FIRST_FIVE_AUTHORITY_DEPTH as depth } from './batch034-first-five-authority-depth.ts';
import { BATCH034_SECOND_FIVE_PUBLICATION as second } from './batch034-second-five-publication.ts';
import { BATCH034_THIRD_FIVE_PUBLICATION as third } from './batch034-third-five-publication.ts';
import { BATCH034_FOURTH_FIVE_PUBLICATION as fourth } from './batch034-fourth-five-publication.ts';
import { BATCH034_FIFTH_FIVE_PUBLICATION as fifth } from './batch034-fifth-five-publication.ts';
export type Batch034Publication = {
 readonly county: string;
 readonly countySource: string;
 readonly watch: string;
 readonly body: readonly string[];
 readonly faq: readonly (readonly [string,string])[];
 readonly milestones: readonly (readonly [string,string,string])[];
 readonly sources: readonly string[];
};
const firstFive = Object.fromEntries((Object.keys(first) as (keyof typeof first)[]).map(id=>{
  const {body,faq,...evidence}=depth[id];
  return [id,{...evidence,body:[...first[id].body,...body],faq:[...first[id].faq,...faq],sources:[...new Set([...first[id].sources,...('sources' in evidence ? evidence.sources : [])])]}];
}));
// Editorial prep only; publishing or registry changes are owned by serial integration.
export const BATCH034_PUBLICATION: Readonly<Record<string,Batch034Publication>> = {...firstFive,...second,...third,...fourth,...fifth};
