import { movingBudgetSourcesReviewed, movingDecisionPanels, type DecisionSource } from '@/data/moving-budget-authority';

export function DecisionSources({ sources }: { sources: readonly DecisionSource[] }) {
  return <div className="mt-5 border-t border-border pt-4">
    <h3 className="font-semibold">Official sources for checking the inputs</h3>
    <ul className="mt-3 space-y-3 text-sm leading-6">{sources.map(source => <li key={source.url}><a href={source.url} className="font-semibold text-primary underline underline-offset-4">{source.name}</a> — {source.use}</li>)}</ul>
    <p className="mt-3 text-xs text-muted-foreground">These linked guidance sources were reviewed {movingBudgetSourcesReviewed}. Check current official details before using changing prices, dates or service rules.</p>
  </div>;
}

export function MovingBudgetEvidence({ topic }: { topic: keyof typeof movingDecisionPanels }) {
  const decision = movingDecisionPanels[topic];
  return <section className="mt-12 border-y border-border py-8" aria-labelledby={'moving-budget-decision-' + topic}>
    <h2 id={'moving-budget-decision-' + topic} className="font-display text-3xl">{decision.title}</h2>
    <div className="mt-4 max-w-3xl space-y-4 text-base leading-7 text-muted-foreground">
      <p>{decision.answer}</p>
      <div className="border-l-2 border-primary pl-4"><h3 className="font-semibold text-foreground">Worked planning example (hypothetical)</h3><p className="mt-2">{decision.scenario}</p></div>
      <div><h3 className="font-semibold text-foreground">What to verify before deciding</h3><p className="mt-2">{decision.action}</p></div>
    </div>
    <DecisionSources sources={decision.sources} />
  </section>;
}
