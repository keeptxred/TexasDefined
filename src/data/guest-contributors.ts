// Real, explicitly verified contributor, distinct from institutional Texas Defined desks.
import type { Author } from "./types";

export const guestContributors = [
  {
    id: "braden-chupp",
    name: "Braden Chupp",
    role: "Guest contributor · Chupp Industrial",
    bio: "Braden Chupp works with Chupp Industrial, an equipment and attachment seller in Chouteau, Oklahoma. He contributed practical guidance on choosing compact equipment for acreage owners; his employer has a commercial interest in equipment sales. Texas Defined independently edits and verifies the published guide.",
    company: "Chupp Industrial",
    commercialUrl: "https://chuppindustrial.com/products/mini-skid-steers",
  },
] satisfies (Author & { company: string; commercialUrl: string })[];

export const guestContributorById = (id: string) => guestContributors.find((author) => author.id === id);

export const authorEntityFragment = (id: string) => guestContributorById(id) ? "person" : "desk";

export function guestContributorSchema(id: string, url: string) {
  const author = guestContributorById(id);
  if (!author) return null;
  return {
    "@type": "Person",
    "@id": `${url}#person`,
    name: author.name,
    description: author.bio,
    url,
    affiliation: { "@type": "Organization", name: author.company },
  };
}
