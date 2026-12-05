import "server-only";
import { parseEnv } from "@/lib/env";

export const env = parseEnv(process.env);
export const fieldKey = Buffer.from(env.FIELD_ENCRYPTION_KEY, "base64");
