import { sql } from "drizzle-orm";
import {
  bigint,
  check,
  date,
  index,
  integer,
  jsonb,
  pgSequence,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const auditLog = pgTable("audit_log", {
  id: uuid("id").primaryKey().defaultRandom(),
  actorId: uuid("actor_id"),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id"),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
}).enableRLS();

export const customers = pgTable(
  "customers",
  {
    id: uuid("id").primaryKey().defaultRandom(),

    fullName: text("full_name").notNull(),
    fatherOrSpouseName: text("father_or_spouse_name"),
    dateOfBirth: date("date_of_birth"),
    mobile: text("mobile").notNull(),
    alternateContact: text("alternate_contact"),
    address: text("address"),
    city: text("city"),
    district: text("district"),
    pinCode: text("pin_code"),

    shopName: text("shop_name"),
    businessType: text("business_type"),
    shopAddress: text("shop_address"),
    yearsInOperation: integer("years_in_operation"),
    businessContact: text("business_contact"),

    aadhaarEncrypted: text("aadhaar_encrypted"),
    aadhaarLast4: text("aadhaar_last4"),
    panEncrypted: text("pan_encrypted"),
    panLast4: text("pan_last4"),

    photoPath: text("photo_path"),
    notes: text("notes"),

    archivedAt: timestamp("archived_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("customers_full_name_idx").on(t.fullName),
    index("customers_mobile_idx").on(t.mobile),
  ],
).enableRLS();

export const loanStatuses = [
  "draft",
  "under_review",
  "approved",
  "rejected",
  "disbursed",
  "active",
  "overdue",
  "completed",
  "closed",
  "restructured",
] as const;

export const repaymentFrequencies = ["daily", "monthly"] as const;

export const loanReferenceSeq = pgSequence("loan_reference_seq", {
  startWith: 1,
});

// All money columns are integer paise stored as bigint and read as JS bigint.
export const loans = pgTable(
  "loans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    loanReference: text("loan_reference")
      .notNull()
      .unique()
      .default(
        sql`'JKF-' || lpad(nextval('loan_reference_seq')::text, 5, '0')`,
      ),
    customerId: uuid("customer_id")
      .notNull()
      .references(() => customers.id, { onDelete: "restrict" }),
    status: text("status", { enum: loanStatuses }).notNull().default("draft"),

    principalPaise: bigint("principal_paise", { mode: "bigint" }).notNull(),
    financingChargePaise: bigint("financing_charge_paise", {
      mode: "bigint",
    }).notNull(),
    totalRepaymentPaise: bigint("total_repayment_paise", {
      mode: "bigint",
    }).notNull(),

    repaymentFrequency: text("repayment_frequency", {
      enum: repaymentFrequencies,
    }).notNull(),
    installmentAmountPaise: bigint("installment_amount_paise", {
      mode: "bigint",
    }).notNull(),
    installmentCount: integer("installment_count").notNull(),

    disbursementDate: date("disbursement_date"),
    firstCollectionDate: date("first_collection_date"),
    negotiatedTerms: text("negotiated_terms"),

    submittedAt: timestamp("submitted_at", { withTimezone: true }),
    approvedAt: timestamp("approved_at", { withTimezone: true }),
    rejectedAt: timestamp("rejected_at", { withTimezone: true }),
    disbursedAt: timestamp("disbursed_at", { withTimezone: true }),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    closedAt: timestamp("closed_at", { withTimezone: true }),

    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (t) => [
    index("loans_customer_id_idx").on(t.customerId),
    index("loans_status_idx").on(t.status),
    check(
      "loans_status_valid",
      sql`${t.status} in ('draft','under_review','approved','rejected','disbursed','active','overdue','completed','closed','restructured')`,
    ),
    check(
      "loans_frequency_valid",
      sql`${t.repaymentFrequency} in ('daily','monthly')`,
    ),
    check("loans_principal_positive", sql`${t.principalPaise} > 0`),
    check(
      "loans_financing_charge_non_negative",
      sql`${t.financingChargePaise} >= 0`,
    ),
    check(
      "loans_total_equals_principal_plus_charge",
      sql`${t.totalRepaymentPaise} = ${t.principalPaise} + ${t.financingChargePaise}`,
    ),
    check("loans_installment_positive", sql`${t.installmentAmountPaise} > 0`),
    check("loans_installment_count_positive", sql`${t.installmentCount} > 0`),
    check(
      "loans_first_collection_not_before_disbursement",
      sql`${t.firstCollectionDate} is null or ${t.disbursementDate} is null or ${t.firstCollectionDate} >= ${t.disbursementDate}`,
    ),
  ],
).enableRLS();
