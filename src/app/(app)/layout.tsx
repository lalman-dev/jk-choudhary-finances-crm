import { Suspense } from "react";
import { Sidebar } from "@/components/layout/sidebar";
import { requireUser } from "@/lib/auth";
import { connection } from "next/server";

async function AuthGate({ children }: { children: React.ReactNode }) {
  await connection();
  await requireUser();
  return <>{children}</>;
}

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      <Suspense
        fallback={
          <aside
            aria-hidden="true"
            className="hidden w-64 shrink-0 bg-ink-950 lg:block"
          />
        }
      >
        <Sidebar />
      </Suspense>
      <div className="flex min-w-0 flex-1 flex-col">
        <Suspense
          fallback={<div className="p-6 text-sm text-muted">Loading…</div>}
        >
          <AuthGate>{children}</AuthGate>
        </Suspense>
      </div>
    </div>
  );
}
