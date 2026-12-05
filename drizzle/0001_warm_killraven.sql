CREATE TABLE "customers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"full_name" text NOT NULL,
	"father_or_spouse_name" text,
	"date_of_birth" date,
	"mobile" text NOT NULL,
	"alternate_contact" text,
	"address" text,
	"city" text,
	"district" text,
	"pin_code" text,
	"shop_name" text,
	"business_type" text,
	"shop_address" text,
	"years_in_operation" integer,
	"business_contact" text,
	"aadhaar_encrypted" text,
	"aadhaar_last4" text,
	"pan_encrypted" text,
	"pan_last4" text,
	"photo_path" text,
	"notes" text,
	"archived_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "customers" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
CREATE INDEX "customers_full_name_idx" ON "customers" USING btree ("full_name");--> statement-breakpoint
CREATE INDEX "customers_mobile_idx" ON "customers" USING btree ("mobile");