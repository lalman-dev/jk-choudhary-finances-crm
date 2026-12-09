CREATE SEQUENCE "public"."loan_reference_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1;--> statement-breakpoint
CREATE TABLE "loans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"loan_reference" text DEFAULT 'JKF-' || lpad(nextval('loan_reference_seq')::text, 5, '0') NOT NULL,
	"customer_id" uuid NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"principal_paise" bigint NOT NULL,
	"financing_charge_paise" bigint NOT NULL,
	"total_repayment_paise" bigint NOT NULL,
	"repayment_frequency" text NOT NULL,
	"installment_amount_paise" bigint NOT NULL,
	"installment_count" integer NOT NULL,
	"disbursement_date" date,
	"first_collection_date" date,
	"negotiated_terms" text,
	"submitted_at" timestamp with time zone,
	"approved_at" timestamp with time zone,
	"rejected_at" timestamp with time zone,
	"disbursed_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"closed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "loans_loan_reference_unique" UNIQUE("loan_reference"),
	CONSTRAINT "loans_status_valid" CHECK ("loans"."status" in ('draft','under_review','approved','rejected','disbursed','active','overdue','completed','closed','restructured')),
	CONSTRAINT "loans_frequency_valid" CHECK ("loans"."repayment_frequency" in ('daily','monthly')),
	CONSTRAINT "loans_principal_positive" CHECK ("loans"."principal_paise" > 0),
	CONSTRAINT "loans_financing_charge_non_negative" CHECK ("loans"."financing_charge_paise" >= 0),
	CONSTRAINT "loans_total_equals_principal_plus_charge" CHECK ("loans"."total_repayment_paise" = "loans"."principal_paise" + "loans"."financing_charge_paise"),
	CONSTRAINT "loans_installment_positive" CHECK ("loans"."installment_amount_paise" > 0),
	CONSTRAINT "loans_installment_count_positive" CHECK ("loans"."installment_count" > 0),
	CONSTRAINT "loans_first_collection_not_before_disbursement" CHECK ("loans"."first_collection_date" is null or "loans"."disbursement_date" is null or "loans"."first_collection_date" >= "loans"."disbursement_date")
);
--> statement-breakpoint
ALTER TABLE "loans" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "loans" ADD CONSTRAINT "loans_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "loans_customer_id_idx" ON "loans" USING btree ("customer_id");--> statement-breakpoint
CREATE INDEX "loans_status_idx" ON "loans" USING btree ("status");