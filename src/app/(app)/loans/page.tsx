import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { customers, loans } from "@/db/schema";
import { Header } from "@/components/layout/header";
import { LOAN_STATUS_LABELS } from "@/lib/loan-status";
import { formatPaise } from "@/lib/money";

export const metadata: Metadata = { title: "Loans" };

function formatDate(value: string | null): string {
  if (!value) return "—";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

export default async function LoansPage() {
  const rows = await db
    .select({
      id: loans.id,
      loanReference: loans.loanReference,
      status: loans.status,
      principalPaise: loans.principalPaise,
      installmentAmountPaise: loans.installmentAmountPaise,
      installmentCount: loans.installmentCount,
      repaymentFrequency: loans.repaymentFrequency,
      totalRepaymentPaise: loans.totalRepaymentPaise,
      firstCollectionDate: loans.firstCollectionDate,
      customerId: customers.id,
      customerName: customers.fullName,
      customerMobile: customers.mobile,
    })
    .from(loans)
    .innerJoin(customers, eq(loans.customerId, customers.id))
    .orderBy(desc(loans.createdAt))
    .limit(200);

  return (
    <>
      <Header title="Loans" />
      <main className="flex-1 space-y-5 p-6">
        <div>
          <h2 className="text-lg font-semibold">All loans</h2>
          <p className="mt-1 text-sm text-muted">
            View and track loans issued to your customers.
          </p>
        </div>

        {rows.length === 0 ? (
          <div className="rounded-(--radius-card) border border-line bg-surface p-10 text-center shadow-(--shadow-card)">
            <h3 className="font-semibold">No loans yet</h3>
            <p className="mt-2 text-sm text-muted">
              Create a loan from a customer profile to see it here.
            </p>
            <Link
              href="/customers"
              className="mt-4 inline-block rounded-lg bg-ink-950 px-4 py-2.5 text-sm font-semibold text-gold-400 hover:bg-ink-800"
            >
              View customers
            </Link>
          </div>
        ) : (
          <>
            <p className="text-sm text-muted">
              Showing {rows.length} {rows.length === 1 ? "loan" : "loans"}
              {rows.length === 200 ? " (latest 200)" : ""}
            </p>

            <div className="overflow-x-auto rounded-(--radius-card) border border-line bg-surface shadow-(--shadow-card)">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-line text-muted">
                  <tr>
                    <th className="px-5 py-3 font-medium">Loan reference</th>
                    <th className="px-4 py-3 font-medium">Customer</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Money lent</th>
                    <th className="px-4 py-3 font-medium">Installment</th>
                    <th className="px-4 py-3 font-medium">Total repayment</th>
                    <th className="px-4 py-3 font-medium">First collection</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((loan) => (
                    <tr
                      key={loan.id}
                      className="border-b border-line last:border-0 hover:bg-paper"
                    >
                      <td className="px-5 py-3 font-medium tabular">
                        <Link
                          href={`/loans/${loan.id}`}
                          className="font-medium hover:text-gold-600"
                        >
                          {loan.loanReference}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/customers/${loan.customerId}`}
                          className="font-medium hover:text-gold-600"
                        >
                          {loan.customerName}
                        </Link>
                        <p className="mt-0.5 text-xs text-muted">
                          {loan.customerMobile}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-block whitespace-nowrap rounded-full bg-paper px-2.5 py-1 text-xs font-medium">
                          {LOAN_STATUS_LABELS[loan.status]}
                        </span>
                      </td>
                      <td className="px-4 py-3 tabular whitespace-nowrap">
                        {formatPaise(loan.principalPaise)}
                      </td>
                      <td className="px-4 py-3 tabular whitespace-nowrap">
                        {formatPaise(loan.installmentAmountPaise)}
                        <span className="text-muted">
                          {" "}
                          × {loan.installmentCount} {loan.repaymentFrequency}
                        </span>
                      </td>
                      <td className="px-4 py-3 tabular whitespace-nowrap">
                        {formatPaise(loan.totalRepaymentPaise)}
                      </td>
                      <td className="px-4 py-3 tabular whitespace-nowrap">
                        {formatDate(loan.firstCollectionDate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </>
  );
}
