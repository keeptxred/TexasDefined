export const MESQUITE_PTAA = {
  slug: 'mesquite-ptaa',
  schoolName: 'Pioneer Technology & Arts Academy – Mesquite Oates',
  title: 'Mesquite PTAA Football: 2026 Participation Status',
  description: 'Mesquite PTAA appeared in the tentative February 2026 UIL football alignment but was omitted from the April revision. Fall 2026 varsity play is unverified.',
  sources: [
    { label: 'PTAA Mesquite Oates campus', url: 'https://texas.ptaa.org/mesquite/' },
    { label: 'UIL letter explaining tentative assignments, February 2, 2026', url: 'https://realignment.uiltexas.org/alignments/2026/2026_RR-Letter.pdf' },
    { label: 'Original tentative UIL football alignment, February 2, 2026', url: 'https://realignment.uiltexas.org/alignments/2026/3AD2FB2026.pdf' },
    { label: 'Revised UIL football alignment, April 1, 2026', url: 'https://www.uiltexas.org/files/alignments/3AD2FB_Rvsd3-31.pdf' },
  ],
  faq: [
    { question: 'Was Mesquite PTAA assigned to District 6?', answer: 'The original February 2, 2026 UIL football alignment tentatively listed Mesquite PTAA in 3A Division II District 6. UIL’s April 1 revision omits the school, so District 6 is not presented as its current placement.' },
    { question: 'Did Mesquite PTAA play varsity football in fall 2026?', answer: 'Fall 2026 varsity participation is unverified. A planned game does not establish that it was played, and omission from the revised alignment does not establish a cancellation, permanent withdrawal, or the reason for the omission.' },
    { question: 'Which school is this?', answer: 'This is the Pioneer Technology & Arts Academy Mesquite Oates charter campus at 3200 Oates Drive in Mesquite, Texas, not a Mesquite ISD team.' },
  ],
};
export function getMesquitePtaaParticipation(slug: string) {
  return slug === MESQUITE_PTAA.slug ? MESQUITE_PTAA : undefined;
}
