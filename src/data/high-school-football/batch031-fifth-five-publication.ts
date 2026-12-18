import { BATCH031_FIFTH_FIVE_VISITOR_EVIDENCE } from './batch031-fifth-five-visitor-evidence.ts';
const additional = {
  "lohn": [
    [
      "In the 2026–28 district sheet, Lohn appears with Brookesmith and other six-man teams in District 8. Read that list as a football assignment, not a current standings table."
    ],
    [
      "Where is the Lohn school campus?",
      "The district lists 1112 FM 504. Confirm the football fixture location separately."
    ]
  ],
  "lometa": [
    [
      "The UIL’s football sheet identifies Lometa as six-man Division I; a general Class 1A sports listing does not tell you the football format. Check the football sheet when following district opponents."
    ],
    [
      "Where do I find the school’s events?",
      "Start with the official Lometa ISD calendar and open the exact varsity fixture."
    ]
  ],
  "lone-oak": [
    [
      "District 8 in the March 31 UIL revision is a 3A Division II football assignment. Use the district listing for opponents and the school’s own game-day notice for admission; neither is a live standings feed."
    ],
    [
      "What is the best source for Lone Oak home ticket instructions?",
      "Use the district’s game-day page, then select the right event on its linked ticket site."
    ]
  ],
  "longview": [
    [
      "The same UIL 6A sheet also lists schools from other leagues of the Metroplex and East Texas. The Longview Lobos are the District 10 entry; a search for 'Longview football' can also surface Pine Tree or Spring Hill, neither of which shares the Lobos’ schedule."
    ],
    [
      "Are Lobo Coliseum and Lobo Stadium the same place?",
      "No. Look for Lobo Stadium on the football fixture; Lobo Coliseum is separately identified by the district."
    ]
  ],
  "longview-pine-tree": [
    [
      "The Pirates are in UIL 4A Division I District 8 for 2026–28, alongside programs such as Lindale and Kilgore. Longview High plays 6A District 10, so Longview’s city name does not tell you which schedule or ticket office to use."
    ],
    [
      "Which UIL district lists Pine Tree football?",
      "4A Division I District 8 for 2026–28."
    ]
  ]
} as const;
export const BATCH031_FIFTH_FIVE_PUBLICATION = Object.fromEntries(Object.entries(BATCH031_FIFTH_FIVE_VISITOR_EVIDENCE).map(([id, evidence]) => {
  const [body, faq] = additional[id as keyof typeof additional];
  return [id, { body: [...evidence.body, ...body], faq: [...evidence.faq, faq], sources: evidence.sources }];
}));
