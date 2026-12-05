export function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-(--radius-card) border border-line bg-surface p-5 shadow-(--shadow-card)">
      <p className="text-sm text-muted">{label}</p>
      <p className="tabular mt-2 text-2xl font-semibold">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}
