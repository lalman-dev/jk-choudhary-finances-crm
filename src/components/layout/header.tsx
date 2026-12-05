export function Header({ title }: { title: string }) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-line bg-surface px-6">
      <h1 className="text-lg font-semibold">{title}</h1>
      <div className="flex items-center gap-4">
        <span className="hidden text-sm text-muted sm:inline">Owner</span>
        <form action="/auth/signout" method="post">
          <button
            type="submit"
            className="rounded-lg border border-line px-3 py-1.5 text-sm font-medium hover:bg-paper"
          >
            Sign out
          </button>
        </form>
      </div>
    </header>
  );
}
