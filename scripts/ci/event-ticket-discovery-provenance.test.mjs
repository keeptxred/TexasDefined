import assert from 'node:assert/strict';
import {test} from 'node:test';
import {eventSourceLinkLabel} from '../../src/data/events/ticket-provider.ts';
import {resolveEventTicketCta} from '../../src/data/events/ticketing.ts';
const direct = 'https://www.ticketmaster.com/event/Z7r9jZ1AAZJjE';
const organizer = 'https://www.rodeohouston.com/tickets/';
const at = new Date('2026-12-17T00:00:00Z');
const tm = {provider:'ticketmaster',officialTicketUrl:direct,saleStatus:'on-sale',source:{kind:'provider',name:'Ticketmaster',url:direct},lastVerifiedAt:'2026-12-17'};
const cta = (link)=>resolveEventTicketCta({offers:[],links:[link]},at);
test('provider feed labels are not organizer or TPWD labels', () => {
 assert.equal(eventSourceLinkLabel('ticketmaster:Z7r9jZ1AAZJjE'),'Third-party ticket listing ↗');
 for(const id of ['official:houston-rodeo','tpwd:event','venue:direct']) assert.equal(eventSourceLinkLabel(id),'Official event site ↗');
});
test('discovered provider fallback keeps its destination without claiming an official box office', () => {
 const x=cta(tm);
 assert.equal(x?.href,direct); assert.equal(x?.label,'View Tickets →');
 assert.match(x?.disclosure,/Third-party.*primary or resale/);
 const y=cta({...tm,provider:'official',officialTicketUrl:organizer,source:{kind:'organizer',name:'Houston Livestock Show and Rodeo',url:organizer}});
 assert.equal(y?.href,organizer); assert.equal(y?.label,'Official Tickets →'); assert.equal(y?.disclosure,undefined);
 assert.equal(cta({...tm,source:{kind:'organizer',name:'Verified organizer',url:organizer}})?.label,'Official Tickets →');
});
test('approved affiliate preserves exact checkout and sponsored disclosure', () => {
 const affiliate='https://ticketmaster.evyy.net/c/7758914/264167/4272?'+new URLSearchParams({u:direct,subId1:'texasdefined',partnerpropertyid:'8837726',MediaPartnerPropertyId:'8837726'});
 const x=cta({...tm,affiliateUrl:affiliate,affiliateExpiresAt:'2026-12-18T00:00:00Z'});
 assert.equal(x?.href,affiliate); assert.equal(x?.label,'Find Tickets →'); assert.match(x?.rel,/sponsored/); assert.match(x?.disclosure,/Affiliate link/);
});

import {readFileSync} from 'node:fs';
test('filtered results, ticket discovery and carousel use the provenance label beside the separate ticket CTA', () => {
 for (const [path, count] of [['src/components/events/EventsLandingPage.tsx', 2], ['src/components/editorial/TexasEventCarousel.tsx', 1]]) {
  const source = readFileSync(new URL('../../'+path, import.meta.url), 'utf8');
  assert.equal([...source.matchAll(/\{eventSourceLinkLabel\(event\.id\)\}/g)].length, count);
  assert.match(source, /<EventTicketCta cta=\{event\.ticketCta\}/);
  assert.doesNotMatch(source, />Official event site ↗<\/a>/);
 }
});
