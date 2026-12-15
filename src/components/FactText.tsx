import type { Confidence, Fact } from '@/data/facts';
import { useTexts } from '@/i18n/Language';

/** A fact with how sure it is. Every fact the interface shows goes through here. */
export function FactText({ fact: [confidence, text] }: { fact: Fact }) {
  return (
    <div className={`fact b-${confidence}`}>
      <p>{text}</p>
      <ConfidenceBadge confidence={confidence} />
    </div>
  );
}

/** `short` is for tight places, such as one figure. */
export function ConfidenceBadge({
  confidence,
  short = false,
}: {
  confidence: Confidence;
  short?: boolean;
}) {
  const names = useTexts().confidence[confidence];
  return <span className={`badge b-${confidence}`}>{short ? names.short : names.label}</span>;
}
