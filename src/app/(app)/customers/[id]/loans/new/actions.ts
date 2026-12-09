"use server";

import { redirect } from "next/navigation";
import { and, eq, isNull } from "drizzle-orm";
import { db } from "@/db";
import { customers, loans } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { computeLoanTerms } from "@/lib/loan-terms";
import { loanInput } from "@/lib/validation/loan";

export type LoanFormState = {
  errors?: Record<string, string>;
};

export async function createLoan(
  _: LoanFormState,
  formData: FormData,
): Promise<LoanFormState> {
  const user = await requireUser();

  const raw: Record<string, string> = {};
  for (const [k, v] of formData.entries())
    if (typeof v === "string") raw[k] = v;

  const parsed = loanInput.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] === "customerId" ? "form" : String(issue.path[0]);
      errors[key] ??= issue.message;
    }
    if (errors.form) errors.form = "This customer could not be found.";
    return { errors };
  }
  const input = parsed.data;

  const [customer] = await db
    .select({ id: customers.id })
    .from(customers)
    .where(and(eq(customers.id, input.customerId), isNull(customers.archivedAt)));
  if (!customer)
    return { errors: { form: "This customer could not be found." } };

  const result = computeLoanTerms({
    principalPaise: input.principal,
    repaymentFrequency: input.repaymentFrequency,
    useDefaultTerms: input.useDefaultTerms,
    installmentAmountPaise: input.installmentAmount,
    installmentCount: input.installmentCount,
  });
  if (!result.ok) return { errors: result.errors };
  const { terms } = result;

  try {
    await db.transaction(async (tx) => {
      // loanReference and status are never set here: the database sequence
      // generates the reference and the column default sets "draft".
      const [row] = await tx
        .insert(loans)
        .values({
          customerId: customer.id,
          principalPaise: terms.principalPaise,
          financingChargePaise: terms.financingChargePaise,
          totalRepaymentPaise: terms.totalRepaymentPaise,
          repaymentFrequency: input.repaymentFrequency,
          installmentAmountPaise: terms.installmentAmountPaise,
          installmentCount: terms.installmentCount,
          firstCollectionDate: input.firstCollectionDate,
          negotiatedTerms: input.negotiatedTerms,
        })
        .returning({ id: loans.id, loanReference: loans.loanReference });

      await writeAudit(
        {
          actorId: user.id,
          action: "loan.create",
          entityType: "loan",
          entityId: row.id,
          // Money is stored as strings in audit metadata: bigint cannot be
          // serialized to JSON.
          metadata: {
            loanReference: row.loanReference,
            customerId: customer.id,
            principalPaise: terms.principalPaise.toString(),
            totalRepaymentPaise: terms.totalRepaymentPaise.toString(),
          },
        },
        tx,
      );
    });
  } catch (error) {
    console.error(
      "loan.create failed:",
      error instanceof Error ? error.message : "unknown error",
    );
    return {
      errors: { form: "The loan could not be saved. Please try again." },
    };
  }

  redirect(`/customers/${customer.id}`);
}
