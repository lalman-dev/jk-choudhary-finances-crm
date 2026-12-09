import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { Header } from "@/components/layout/header";
import { requireUser } from "@/lib/auth";
import { LoanForm } from "./loan-form";

export const metadata: Metadata = { title: "Create loan" };

export default async function NewLoanPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();

  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();

  const [customer] = await db
    .select({ fullName: customers.fullName, archivedAt: customers.archivedAt })
    .from(customers)
    .where(eq(customers.id, id));

  if (!customer) notFound();
  if (customer.archivedAt) redirect(`/customers/${id}`);

  return (
    <>
      <Header title="Create loan" />
      <main className="flex-1 space-y-6 p-6">
        <Link
          href={`/customers/${id}`}
          className="text-sm text-muted hover:text-text"
        >
          ← Back to {customer.fullName}
        </Link>
        <LoanForm customerId={id} customerName={customer.fullName} />
      </main>
    </>
  );
}
