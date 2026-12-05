import postgres from "postgres";

process.loadEnvFile(".env.local");

const sql = postgres(process.env.DATABASE_URL, { prepare: false });

try {
  const rows = await sql`
    select c.relname, c.relrowsecurity
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = ${"public"} and c.relkind = ${"r"}
    order by c.relname`;
  console.table(rows);
} catch (e) {
  console.error(e.message);
  process.exitCode = 1;
} finally {
  await sql.end();
}
