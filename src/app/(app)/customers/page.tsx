import type { Metadata } from "next";
import Link from "next/link";
import { desc, isNull } from "drizzle-orm";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { Header } from "@/components/layout/header";
import { maskAadhaar } from "@/lib/identity";

export const metadata: Metadata = { title: "Customers" };

export default async function CustomersPage() {
  const rows = await db
    .select({
      id: customers.id,
      fullName: customers.fullName,
      mobile: customers.mobile,
      shopName: customers.shopName,
      city: customers.city,
      aadhaarLast4: customers.aadhaarLast4,
    })
    .from(customers)
    .where(isNull(customers.archivedAt))
    .orderBy(desc(customers.createdAt));

  return (
    <>
      <Header title="Customers" />
      <main className="flex-1 space-y-4 p-6">
        <div className="flex justify-end">
          <Link
            href="/customers/new"
            className="rounded-lg bg-ink-950 px-4 py-2.5 text-sm font-semibold text-gold-400 hover:bg-ink-800"
          >
            Add customer
          </Link>
        </div>
        {rows.length === 0 ? (
          <div className="rounded-(--radius-card) border border-line bg-surface p-10 text-center text-sm text-muted">
            No customers yet. Add your first customer to get started.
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
                  <tr key={r.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3 font-medium">{r.fullName}</td>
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
