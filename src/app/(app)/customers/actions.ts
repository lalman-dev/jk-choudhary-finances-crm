"use server";

import { redirect } from "next/navigation";
import { db } from "@/db";
import { customers } from "@/db/schema";
import { requireUser } from "@/lib/auth";
import { writeAudit } from "@/lib/audit";
import { encryptField } from "@/lib/crypto";
import { fieldKey } from "@/lib/env.server";
import { last4 } from "@/lib/identity";
import { customerInput } from "@/lib/validation/customer";

export type CustomerFormState = {
  errors?: Record<string, string>;
  values?: Record<string, string>;
};

export async function createCustomer(
  _: CustomerFormState,
  formData: FormData,
): Promise<CustomerFormState> {
  const user = await requireUser();

  const raw: Record<string, string> = {};
  for (const [k, v] of formData.entries())
    if (typeof v === "string") raw[k] = v;

  const parsed = customerInput.safeParse(raw);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      errors[String(issue.path[0])] ??= issue.message;
    }
    const { aadhaar: _a, pan: _p, ...values } = raw;
    return { errors, values };
  }

  const { aadhaar, pan, ...rest } = parsed.data;
  const [row] = await db
    .insert(customers)
    .values({
      ...rest,
      aadhaarEncrypted: aadhaar ? encryptField(aadhaar, fieldKey) : null,
      aadhaarLast4: aadhaar ? last4(aadhaar) : null,
      panEncrypted: pan ? encryptField(pan, fieldKey) : null,
      panLast4: pan ? last4(pan) : null,
    })
    .returning({ id: customers.id });

  await writeAudit({
    actorId: user.id,
    action: "customer.create",
    entityType: "customer",
    entityId: row.id,
  });

  redirect("/customers");
}
