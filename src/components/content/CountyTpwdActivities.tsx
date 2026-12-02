import { getTpwdActivitiesForDestination } from "@/data/tpwd-calendar";

type Park = { slug: string; name: string; officialUrl?: string };
type Program = { id: string; title: string; parkName: string; date: string; url: string };

/** Reuses official dated TPWD program links; no description or image is copied. */
export function CountyTpwdActivities({ parks }: { parks: Park[] }) {
  const unique = new Map<string, Program>();
  for (const park of parks) {
    for (const event of getTpwdActivitiesForDestination(park, { limit: 10 })) {
      const id = park.slug + ":" + event.title.toLowerCase();
      // A repeating program is a single row; the earliest upcoming occurrence
      // remains the official link, and readers can check later dates with TPWD.
      if (!unique.has(id)) {
        unique.set(id, {
          id, title: event.title, parkName: park.name,
          date: event.startDate, url: event.officialUrl,
        });
      }
    }
  }
  const programs = [...unique.values()]
    .sort((a, b) => a.date.localeCompare(b.date) || a.parkName.localeCompare(b.parkName))
    .slice(0, 6);
  if (!programs.length) return null;
  const dateLabel = (iso: string) => new Intl.DateTimeFormat("en-US", {
    month: "short", day: "numeric", timeZone: "UTC",
  }).format(new Date(iso + "T12:00:00Z"));

  return <section className="mt-7 border-t border-border pt-5" aria-labelledby="local-tpwd-heading">
    <p className="eyebrow text-primary">State park calendar · TPWD</p>
    <h3 id="local-tpwd-heading" className="mt-2 font-display text-2xl">Upcoming park activities</h3>
    <p className="mt-2 text-sm text-muted-foreground">
      Ranger programs and other visitor activities at the local parks listed above.
      Confirm admission, registration, meeting locations and changes with Texas Parks and Wildlife.
    </p>
    <ul className="mt-4 grid gap-3 md:grid-cols-2">
      {programs.map(program => <li key={program.id} className="border-t border-border pt-3">
        <a href={program.url} rel="noopener noreferrer" target="_blank" className="font-semibold text-primary underline underline-offset-4">{program.title} ↗</a>
        <p className="mt-1 text-sm text-muted-foreground">{dateLabel(program.date)} · {program.parkName}</p>
      </li>)}
    </ul>
    <a href="/events?category=tpwd#calendar" className="mt-5 inline-block text-sm font-semibold text-primary underline underline-offset-4">
      Browse all upcoming TPWD activities →
    </a>
  </section>;
}
