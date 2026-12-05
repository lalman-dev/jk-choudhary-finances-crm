import postgres from "postgres";

process.loadEnvFile(".env.local");

const sql = postgres(process.env.DATABASE_URL, { prepare: false });

try {
  console.table(
    await sql`select full_name, left(aadhaar_encrypted, 3) as aadhaar_prefix,
      length(aadhaar_encrypted) as aadhaar_len, aadhaar_last4,
      left(pan_encrypted, 3) as pan_prefix, pan_last4 from customers`,
  );
  console.table(
    await sql`select action, entity_type, created_at from audit_log order by created_at desc limit 5`,
  );
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await sql.end();
}
