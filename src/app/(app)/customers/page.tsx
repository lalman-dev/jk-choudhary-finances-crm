import type { Metadata } from "next";
import Link from "next/link";
import { and, asc, desc, eq, ilike, isNotNull, isNull, or } from "drizzle-orm";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { Header } from "@/components/layout/header";
import { maskAadhaar } from "@/lib/identity";
import { escapeLike, firstParam } from "@/lib/search";

export const metadata: Metadata = { title: "Customers" };

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = firstParam(sp.q).trim().slice(0, 100);
  const city = firstParam(sp.city).trim().slice(0, 100);

  const conditions = [isNull(customers.archivedAt)];
  if (q) {
    const pattern = `%${escapeLike(q)}%`;
    conditions.push(
      or(
        ilike(customers.fullName, pattern),
        ilike(customers.mobile, pattern),
        ilike(customers.shopName, pattern),
      )!,
    );
  }
  if (city) conditions.push(eq(customers.city, city));

  const [rows, cityRows] = await Promise.all([
    db
      .select({
        id: customers.id,
        fullName: customers.fullName,
        mobile: customers.mobile,
        shopName: customers.shopName,
        city: customers.city,
        aadhaarLast4: customers.aadhaarLast4,
      })
      .from(customers)
      .where(and(...conditions))
      .orderBy(desc(customers.createdAt))
      .limit(200),
    db
      .selectDistinct({ city: customers.city })
      .from(customers)
      .where(and(isNull(customers.archivedAt), isNotNull(customers.city)))
      .orderBy(asc(customers.city)),
  ]);

  const filtered = Boolean(q || city);

  return (
    <>
      <Header title="Customers" />
      <main className="flex-1 space-y-4 p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <form method="get" className="flex flex-wrap items-end gap-2">
            <div>
              <label htmlFor="q" className="mb-1 block text-xs text-muted">
                Search
              </label>
              <input
                id="q"
                name="q"
                defaultValue={q}
                placeholder="Name, mobile or shop"
                className="w-64 rounded-lg border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-gold-500 focus:ring-2 focus:ring-gold-500/30"
              />
            </div>
            <div>
              <label htmlFor="city" className="mb-1 block text-xs text-muted">
                City
              </label>
              <select
                id="city"
                name="city"
                defaultValue={city}
                className="rounded-lg border border-line bg-surface px-3 py-2 text-sm outline-none focus:border-gold-500"
              >
                <option value="">All cities</option>
                {cityRows.map((c) => (
                  <option key={c.city} value={c.city ?? ""}>
                    {c.city}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              className="rounded-lg border border-line bg-surface px-4 py-2 text-sm font-medium hover:bg-paper"
            >
              Search
            </button>
            {filtered ? (
              <Link
                href="/customers"
                className="py-2 text-sm text-muted hover:text-text"
              >
                Clear
              </Link>
            ) : null}
          </form>
          <Link
            href="/customers/new"
            className="rounded-lg bg-ink-950 px-4 py-2.5 text-sm font-semibold text-gold-400 hover:bg-ink-800"
          >
            Add customer
          </Link>
        </div>

        {rows.length === 0 ? (
          <div className="rounded-(--radius-card) border border-line bg-surface p-10 text-center text-sm text-muted">
            {filtered
              ? "No customers match your search."
              : "No customers yet. Add your first customer to get started."}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-(--radius-card) border border-line bg-surface shadow-(--shadow-card)">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Name</th>
                  <th className="px-4 py-3 font-medium">Mobile</th>
                  <th className="px-4 py-3 font-medium">Shop</th>
                  <th className="px-4 py-3 font-medium">City</th>
                  <th className="px-4 py-3 font-medium">Aadhaar</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr
                    key={r.id}
                    className="border-b border-line last:border-0 hover:bg-paper"
                  >
                    <td className="px-4 py-3 font-medium">
                      <Link
                        href={`/customers/${r.id}`}
                        className="hover:text-gold-600"
                      >
                        {r.fullName}
                      </Link>
                    </td>
                    <td className="tabular px-4 py-3">{r.mobile}</td>
                    <td className="px-4 py-3">{r.shopName ?? "—"}</td>
                    <td className="px-4 py-3">{r.city ?? "—"}</td>
                    <td className="tabular px-4 py-3">
                      {maskAadhaar(r.aadhaarLast4)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
