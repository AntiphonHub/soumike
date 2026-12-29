import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { getDatabaseUrl } from "@/lib/env";

let database: ReturnType<typeof drizzle> | undefined;

export function getDb() {
  return (database ??= drizzle(postgres(getDatabaseUrl())));
}
