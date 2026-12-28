// Exact governing-source owners checked by the existing bounded football watcher.
// These are source IDs, never school URLs or page certification.
export const EXTRA_FOOTBALL_ASSOCIATION_SOURCES = Object.freeze({
  "uil-2026-alpha-alignment": {
    "url": "https://www.realignment.uiltexas.org/alignments/2026/Alpha_26-28.pdf",
    "scope": "held-utopia-alpha"
  },
  "uil-district-1ad1fb2026": {
    "url": "https://realignment.uiltexas.org/alignments/2026/1AD1FB2026.pdf",
    "scope": "district-alignment"
  },
  "uil-district-1ad2fb2026": {
    "url": "https://realignment.uiltexas.org/alignments/2026/1AD2FB2026.pdf",
    "scope": "district-alignment"
  },
  "uil-district-1ad2fb-rvsd6-15": {
    "url": "https://www.uiltexas.org/files/alignments/1AD2FB_Rvsd6-15.pdf",
    "scope": "district-alignment"
  },
  "uil-district-2ad1fb2026": {
    "url": "https://realignment.uiltexas.org/alignments/2026/2AD1FB2026.pdf",
    "scope": "district-alignment"
  },
  "uil-district-2ad2fb2026": {
    "url": "https://realignment.uiltexas.org/alignments/2026/2AD2FB2026.pdf",
    "scope": "district-alignment"
  },
  "uil-district-fb2ad2-rvsd10-19": {
    "url": "https://www.uiltexas.org/files/alignments/FB2AD2_Rvsd10-19.pdf",
    "scope": "district-alignment"
  },
  "uil-district-3ad1fb2026": {
    "url": "https://realignment.uiltexas.org/alignments/2026/3AD1FB2026.pdf",
    "scope": "district-alignment"
  },
  "uil-district-3ad2fb2026": {
    "url": "https://realignment.uiltexas.org/alignments/2026/3AD2FB2026.pdf",
    "scope": "district-alignment"
  },
  "uil-district-3ad2fb-rvsd3-31": {
    "url": "https://www.uiltexas.org/files/alignments/3AD2FB_Rvsd3-31.pdf",
    "scope": "district-alignment"
  },
  "uil-district-4ad1fb2026": {
    "url": "https://realignment.uiltexas.org/alignments/2026/4AD1FB2026.pdf",
    "scope": "district-alignment"
  },
  "uil-district-4ad2fb2026": {
    "url": "https://realignment.uiltexas.org/alignments/2026/4AD2FB2026.pdf",
    "scope": "district-alignment"
  },
  "uil-district-4ad2fb-rvsd2-27": {
    "url": "https://www.uiltexas.org/files/alignments/4AD2FB_Rvsd2-27.pdf",
    "scope": "district-alignment"
  },
  "uil-district-5ad1fb2026": {
    "url": "https://realignment.uiltexas.org/alignments/2026/5AD1FB2026.pdf",
    "scope": "district-alignment"
  },
  "uil-district-5ad2fb2026": {
    "url": "https://realignment.uiltexas.org/alignments/2026/5AD2FB2026.pdf",
    "scope": "district-alignment"
  },
  "uil-district-6abbfb2026": {
    "url": "https://realignment.uiltexas.org/alignments/2026/6ABBFB2026.pdf",
    "scope": "district-alignment"
  },
  "uil-district-enrollment-alpha": {
    "url": "https://www.uiltexas.org/files/alignments/Alpha_26-28.pdf",
    "scope": "district-enrollment"
  },
  "uil-football-all-time-appearances": {
    "url": "https://www.uiltexas.org/football/all-time-appearances",
    "scope": "championship-history"
  },
  "uil-football-recent-archives": {
    "url": "https://www.uiltexas.org/football/archives",
    "scope": "championship-history"
  },
  "uil-football-playoff-brackets": {
    "url": "https://www.uiltexas.org/football/playoff-brackets",
    "scope": "playoffs"
  }
});

export function mergeFootballSourceActionQueue(prior,priorComments,incoming) {
  const marker='## Additional unresolved source work in comments';
  const pointer='Additional source-work rows are preserved in this issue’s comments when the body reaches its safe size; review those unresolved rows too.';
  const known=new Set((prior+'\n'+priorComments).split(/\r?\n/));
  const delta=[...new Set(incoming.split(/\r?\n/).filter(line=>line.startsWith('- ')&&!known.has(line)))];
  if(!delta.length)return {body:prior,comment:''};
  const base=prior.includes(marker)?prior:prior.trimEnd()+'\n\n'+marker+'\n'+pointer+'\n';
  const addition='\n## Additional unresolved source work\n'+delta.join('\n')+'\n';
  if((base+addition).length<=50000)return {body:base+addition,comment:''};
  if(base.length>60000||addition.length>60000)throw Error('Source action queue is full: preserve every unresolved row before continuing');
  return {body:base,comment:addition.trimStart()};
}
