import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env" });

const connectionString =
  process.env.DATABASE_URL || "postgres://postgres:postgres@localhost:5434/projeto_adm";

// Disable prefetch as it is not supported for "Transaction" pool mode if used later
const client = postgres(connectionString, { prepare: false });
export const db = drizzle(client, { schema });
