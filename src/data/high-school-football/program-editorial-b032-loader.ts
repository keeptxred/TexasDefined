import { FOOTBALL_PROGRAM_EDITORIAL_B032_GROUP_1 } from './program-editorial-b032-group-1.ts';
import { FOOTBALL_PROGRAM_EDITORIAL_B032_GROUP_2 } from './program-editorial-b032-group-2.ts';
import { FOOTBALL_PROGRAM_EDITORIAL_B032_GROUP_3 } from './program-editorial-b032-group-3.ts';
import { FOOTBALL_PROGRAM_EDITORIAL_B032_GROUP_4 } from './program-editorial-b032-group-4.ts';
import { FOOTBALL_PROGRAM_EDITORIAL_B032_GROUP_5 } from './program-editorial-b032-group-5.ts';
import type { FootballProgramEditorial } from './program-editorial';
const rows: Readonly<Partial<Record<string, FootballProgramEditorial>>> = {...FOOTBALL_PROGRAM_EDITORIAL_B032_GROUP_1,...FOOTBALL_PROGRAM_EDITORIAL_B032_GROUP_2,...FOOTBALL_PROGRAM_EDITORIAL_B032_GROUP_3,...FOOTBALL_PROGRAM_EDITORIAL_B032_GROUP_4,...FOOTBALL_PROGRAM_EDITORIAL_B032_GROUP_5};
export function getBatch032Editorial(slug:string){ const record=rows[slug]; if(!record?.seo)return record; return {...record,seo:{...record.seo,title:record.seo.title.replace(/ \| Texas Defined$/,'')}}; }
