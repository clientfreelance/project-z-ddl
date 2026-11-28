import postgres from "postgres";
import type { application } from "./registration-input";
import type { z } from "zod";

export type RegistrationStatus = "new" | "contacted" | "confirmed" | "closed";
type ApplicationFields = Omit<z.output<typeof application>, "accuracy" | "contact">;
export type Registration = ApplicationFields & {
  id: string;
  consent: boolean;
  created_at: string;
  registration_status: RegistrationStatus;
};

let connection: ReturnType<typeof postgres> | undefined;

export function getDb() {
  if (connection) return connection;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is missing.");
  connection = postgres(url, { prepare: false, max: 1, idle_timeout: 20, connect_timeout: 10 });
  return connection;
}
