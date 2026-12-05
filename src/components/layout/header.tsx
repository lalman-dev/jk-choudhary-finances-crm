export function Header({ title }: { title: string }) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-line bg-surface px-6">
      <h1 className="text-lg font-semibold">{title}</h1>
      <div className="flex items-center gap-3">
        <span className="hidden text-sm text-muted sm:inline">Owner</span>
        <div
          aria-hidden
          className="flex h-9 w-9 items-center justify-center rounded-full bg-ink-950 text-xs font-semibold text-gold-400"
        >
          JK
        </div>
      </div>
    </header>
  );
}
