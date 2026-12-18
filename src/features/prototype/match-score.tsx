export function MatchScore({ score }: { score: number }) {
  const band = score >= 80 ? "green" : score >= 60 ? "yellow" : score >= 40 ? "orange" : "red";
  return (
    <span className="inline-flex max-w-full flex-col items-start gap-1">
      <span className="match-score" data-score-band={band}>
        Match Score: {score}%
      </span>
      <span className="max-w-52 text-xs text-muted-foreground">
        Przykład szkoleniowy, bez oceny kompetencji i rekomendacji zatrudnienia.
      </span>
    </span>
  );
}
