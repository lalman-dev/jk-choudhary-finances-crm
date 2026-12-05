import type { Metadata } from "next";
import { Header } from "@/components/layout/header";
import { StatCard } from "@/components/ui/stat-card";

export const metadata: Metadata = { title: "Dashboard" };

const OVERVIEW = [
  "Total lending capital",
  "Capital deployed",
  "Principal outstanding",
  "Principal recovered",
  "Financing charges collected",
  "Financing charges receivable",
  "Penalties collected",
  "Total expenses",
  "Net realized profit",
  "Available lending capital",
];

const TODAY = ["Expected today", "Collected today", "Pending", "Overdue"];

export default function DashboardPage() {
  return (
    <>
      <Header title="Dashboard" />
      <main className="flex-1 space-y-8 p-6">
        <section aria-labelledby="overview">
          <h2 id="overview" className="mb-3 text-sm font-semibold text-muted">
            Financial overview
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {OVERVIEW.map((label) => (
              <StatCard key={label} label={label} value="₹0" />
            ))}
          </div>
        </section>
        <section aria-labelledby="today">
          <h2 id="today" className="mb-3 text-sm font-semibold text-muted">
            Daily collections
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {TODAY.map((label) => (
              <StatCard key={label} label={label} value="₹0" />
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
