import illustrations from "@/data/suti-editorial-illustrations.json";

/** Owner-approved AI illustrations, deliberately separate from documentary photography and attraction schema. */
export function SutiEditorialIllustrations() {
  return (
    <section id="suti-editorial-illustrations" aria-labelledby="suti-illustrations-title" className="mt-12 border-t border-border pt-8">
      <p className="eyebrow text-primary">Editorial illustration · AI-generated</p>
      <h2 id="suti-illustrations-title" className="mt-3 font-display text-3xl">A visual introduction to rice-spirit craft</h2>
      <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground">These three Texas Defined illustrations were generated with AI to convey the subject of the guide. They are not photographs of the actual SuTi property, tasting room, production facility, people or products, and the invented signage does not imply approval by the distillery. For documentary photographs and actual visitor information, consult <a href="https://www.sutiusa.com/" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">the distillery's official website</a> and <a href="https://texashighways.com/food-drink/the-new-north-texas-distillery-resurrecting-a-vietnamese-spirit/" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline underline-offset-4">Texas Highways' photographed profile</a>.</p>
      <div className="mt-6 grid gap-6 sm:grid-cols-2">
        {illustrations.map((item, index) => (
          <figure key={item.src} className={`min-w-0 overflow-hidden rounded-xl border border-border bg-surface ${index === 0 ? "sm:col-span-2" : ""}`}>
            <p className="border-b border-border px-4 py-3 text-sm font-semibold text-foreground">AI-generated illustration — not an actual site photograph</p>
            <img src={item.src} alt={item.alt} width={item.width} height={item.height} loading="lazy" decoding="async" fetchPriority="low" className="block h-auto w-full object-contain" />
            <figcaption className="p-4 text-sm leading-6 text-muted-foreground">
              <strong className="block text-base text-foreground">{item.title}</strong>
              <p className="mt-2">{item.caption}</p>
              <p className="mt-2 text-xs">AI-generated for Texas Defined · November 30, 2026</p>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
