import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { Header } from "@/components/layout/header";
import { maskAadhaar, maskPan } from "@/lib/identity";

export const metadata: Metadata = { title: "Customer" };

function formatDate(value: string | null): string {
  if (!value) return "—";
  const [y, m, d] = value.split("-");
  return `${d}/${m}/${y}`;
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
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</dl>
    </section>
  );
}

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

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

  return (
    <>
      <Header title={c.fullName} />
      <main className="flex-1 space-y-6 p-6">
        <Link href="/customers" className="text-sm text-muted hover:text-text">
          ← All customers
        </Link>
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
          <div className="sm:col-span-2 lg:col-span-3 whitespace-pre-wrap text-sm">
            {c.notes || "—"}
          </div>
        </Section>
        <p className="text-sm text-muted">
          Loans, repayment history and documents will appear here once those
          features are built.
        </p>
      </main>
    </>
  );
}
