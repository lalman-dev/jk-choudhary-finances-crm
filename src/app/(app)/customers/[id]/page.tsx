import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { z } from "zod";

import { db } from "@/db";
import { customers, loans } from "@/db/schema";
import { Header } from "@/components/layout/header";
import { maskAadhaar, maskPan } from "@/lib/identity";
import { LOAN_STATUS_LABELS } from "@/lib/loan-status";
import { formatPaise } from "@/lib/money";

export const metadata: Metadata = { title: "Customer" };

function formatDate(value: string | null): string {
  if (!value) return "—";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

function Field({
  label,
  value,
}: {
  label: string;
  value: string | number | null;
}) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-0.5 text-sm">
        {value === null || value === "" ? "—" : value}
      </dd>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-(--radius-card) border border-line bg-surface p-6 shadow-(--shadow-card)">
      <h2 className="mb-4 text-sm font-semibold">{title}</h2>
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {children}
      </dl>
    </section>
  );
}

function CustomerLoading() {
  return (
    <main className="flex-1 space-y-6 p-6" aria-label="Loading customer">
      <div className="h-5 w-32 animate-pulse rounded bg-paper" />
      <div className="h-8 w-64 animate-pulse rounded bg-paper" />
      <div className="h-48 animate-pulse rounded-(--radius-card) bg-paper" />
      <div className="h-40 animate-pulse rounded-(--radius-card) bg-paper" />
    </main>
  );
}

async function CustomerDetailContent({ id }: { id: string }) {
  const [c] = await db
    .select({
      fullName: customers.fullName,
      fatherOrSpouseName: customers.fatherOrSpouseName,
      dateOfBirth: customers.dateOfBirth,
      mobile: customers.mobile,
      alternateContact: customers.alternateContact,
      address: customers.address,
      city: customers.city,
      district: customers.district,
      pinCode: customers.pinCode,
      shopName: customers.shopName,
      businessType: customers.businessType,
      shopAddress: customers.shopAddress,
      yearsInOperation: customers.yearsInOperation,
      businessContact: customers.businessContact,
      aadhaarLast4: customers.aadhaarLast4,
      panLast4: customers.panLast4,
      notes: customers.notes,
      archivedAt: customers.archivedAt,
    })
    .from(customers)
    .where(eq(customers.id, id));

  if (!c) notFound();

  const customerLoans = await db
    .select({
      id: loans.id,
      loanReference: loans.loanReference,
      status: loans.status,
      principalPaise: loans.principalPaise,
      totalRepaymentPaise: loans.totalRepaymentPaise,
      repaymentFrequency: loans.repaymentFrequency,
      installmentAmountPaise: loans.installmentAmountPaise,
      installmentCount: loans.installmentCount,
      firstCollectionDate: loans.firstCollectionDate,
    })
    .from(loans)
    .where(eq(loans.customerId, id))
    .orderBy(desc(loans.createdAt));

  return (
    <>
      <Header title={c.fullName} />

      <main className="flex-1 space-y-6 p-6">
        <div className="flex items-center justify-between gap-3">
          <Link
            href="/customers"
            className="text-sm text-muted hover:text-text"
          >
            ← All customers
          </Link>

          {c.archivedAt ? null : (
            <Link
              href={`/customers/${id}/loans/new`}
              className="rounded-lg bg-ink-950 px-4 py-2.5 text-sm font-semibold text-gold-400 hover:bg-ink-800"
            >
              Create loan
            </Link>
          )}
        </div>

        {c.archivedAt ? (
          <p className="rounded-lg bg-warning/10 px-4 py-2 text-sm text-warning">
            This customer is archived.
          </p>
        ) : null}

        <Section title="Personal details">
          <Field label="Full name" value={c.fullName} />
          <Field
            label="Father's / spouse's name"
            value={c.fatherOrSpouseName}
          />
          <Field label="Date of birth" value={formatDate(c.dateOfBirth)} />
          <Field label="Mobile" value={c.mobile} />
          <Field label="Alternate contact" value={c.alternateContact} />
          <Field label="Address" value={c.address} />
          <Field label="City" value={c.city} />
          <Field label="District" value={c.district} />
          <Field label="PIN code" value={c.pinCode} />
        </Section>

        <Section title="Shop details">
          <Field label="Shop / business name" value={c.shopName} />
          <Field label="Business type" value={c.businessType} />
          <Field label="Shop address" value={c.shopAddress} />
          <Field label="Years in operation" value={c.yearsInOperation} />
          <Field label="Business contact" value={c.businessContact} />
        </Section>

        <Section title="Identity">
          <Field label="Aadhaar" value={maskAadhaar(c.aadhaarLast4)} />
          <Field label="PAN" value={maskPan(c.panLast4)} />
        </Section>

        <Section title="Notes">
          <div className="whitespace-pre-wrap text-sm sm:col-span-2 lg:col-span-3">
            {c.notes || "—"}
          </div>
        </Section>

        <section className="rounded-(--radius-card) border border-line bg-surface shadow-(--shadow-card)">
          <h2 className="px-6 pt-6 text-sm font-semibold">Loans</h2>

          {customerLoans.length === 0 ? (
            <p className="px-6 pb-6 pt-3 text-sm text-muted">
              No loans yet. Use Create loan to add the first one.
            </p>
          ) : (
            <div className="overflow-x-auto pt-3">
              <table className="w-full text-left text-sm">
                <thead className="border-y border-line text-muted">
                  <tr>
                    <th className="px-6 py-3 font-medium">Reference</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Money lent</th>
                    <th className="px-4 py-3 font-medium">Installment</th>
                    <th className="px-4 py-3 font-medium">Total repayment</th>
                    <th className="px-4 py-3 font-medium">First collection</th>
                  </tr>
                </thead>
                <tbody>
                  {customerLoans.map((loan) => (
                    <tr
                      key={loan.id}
                      className="border-b border-line last:border-0"
                    >
                      <td className="tabular px-6 py-3 font-medium">
                        {loan.loanReference}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-paper px-2.5 py-0.5 text-xs font-medium">
                          {LOAN_STATUS_LABELS[loan.status]}
                        </span>
                      </td>
                      <td className="tabular px-4 py-3">
                        {formatPaise(loan.principalPaise)}
                      </td>
                      <td className="tabular px-4 py-3">
                        {formatPaise(loan.installmentAmountPaise)}{" "}
                        <span className="text-muted">
                          × {loan.installmentCount}{" "}
                          {loan.repaymentFrequency === "daily"
                            ? "daily"
                            : "monthly"}
                        </span>
                      </td>
                      <td className="tabular px-4 py-3">
                        {formatPaise(loan.totalRepaymentPaise)}
                      </td>
                      <td className="tabular px-4 py-3">
                        {formatDate(loan.firstCollectionDate)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="text-sm text-muted">
          Repayment history and documents will appear here once those features
          are built.
        </p>
      </main>
    </>
  );
}

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!z.uuid().safeParse(id).success) {
    notFound();
  }

  return (
    <Suspense fallback={<CustomerLoading />}>
      <CustomerDetailContent id={id} />
    </Suspense>
  );
}
