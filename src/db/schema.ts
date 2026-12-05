import {
  date,
  index,
  integer,
  jsonb,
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
