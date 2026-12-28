// Utopia reader-only source update, deliberately separate from the immutable
// Batch050 Hampton technical identity proof and historical status source file.
import {getB050ProgramStatus} from './batch050-program-status.ts';
const utopiaStatus=getB050ProgramStatus('utopia')!;
const UTOPIA_READER_STATUS={
  ...utopiaStatus,
  sections:[
  [
    "What does the official UIL alphabetical listing show?",
    "The 2026–28 UIL alphabetical listing, page 30, records Utopia as 1A with enrollment 71, volleyball district 30 and basketball district 31. Its football district and division columns are blank and FB Type is None. That is explicit evidence of no UIL football assignment in that listing, not evidence of no sports or no activity in every association."
  ],
  [
    "Is there a current varsity football schedule?",
    "Our December 24 review of Utopia ISD’s athletics page found separate high-school schedules for volleyball, cross country, tennis, girls’ and boys’ basketball, track and golf; its junior-high schedules cover volleyball, cross country, tennis, basketball and track. Neither published list includes football in that December 24 review. The linked high-school volleyball schedule is dated 2026, and the 2026–27 Athletic Handbook addresses UIL eligibility and general athletic conduct but does not expressly state whether another football program exists. The school athletics page was reachable on December 27, but its public rendering did not expose a new football schedule. Together with the UIL record, these sources establish no listed current football assignment or schedule, not universal nonparticipation. No game, cancellation, forfeit or score is verified."
  ],
  [
    "What would establish a future change?",
    "Check an official updated UIL football assignment, another governing association or a school-issued varsity schedule or result. For travel or participation questions, the school district lists 258 School Street, Utopia, TX 78884 and 830-333-9989; ask specifically about varsity tackle football and the current venue. TexasDefined does not infer a future season from the 2026–28 alphabetical listing."
  ],
  [
    "Does the school compete in other UIL sports?",
    "Yes. UIL’s 2025–26 Conference 1A girls’ golf state results record Utopia’s team as first place with a two-day total of 786. That is a separately documented sport, not evidence of football participation. The district’s current public calendar is the appropriate source for scheduled non-football events."
  ]
],
  sources:[
  [
    "UIL 2026–28 alphabetical listing (PDF, page 30)",
    "https://www.realignment.uiltexas.org/alignments/2026/Alpha_26-28.pdf#page=30"
  ],
  [
    "Utopia ISD athletics",
    "https://www.utopiaisd.net/page/athletics"
  ],
  [
    "Utopia ISD public events",
    "https://www.utopiaisd.net/events"
  ],
  [
    "Utopia ISD 2026–27 Athletic Handbook",
    "https://drive.google.com/file/d/1eGsSHimeB60gEgSWFlJxDvhqU7zZ81HX/view?usp=sharing"
  ],
  [
    "Utopia ISD 2026 high-school volleyball schedule",
    "https://docs.google.com/spreadsheets/d/1JFiswJorUaxT3bEP6hrRNrFzQ9JL-p_qlWIhN3XLENQ/edit#gid=0"
  ],
  ["UIL 2025–26 girls’ golf state team results", "https://www.uiltexas.org/golf/state-results/2025-2026-1a-girls-golf-state-results"]
],
} as const;
export function getB050ReaderProgramStatus(slug:string){return slug==='utopia'?UTOPIA_READER_STATUS:getB050ProgramStatus(slug);}
