import "server-only";
import { z } from "zod";

function blankAsUndefined(value: unknown) {
  return typeof value === "string" && value.trim() === "" ? undefined : value;
}

const optionalString = z.preprocess(blankAsUndefined, z.string().trim().optional());

const databaseUrl = z.url({ protocol: /^postgres(ql)?$/ });

const authEnv = z
  .object({
    BETTER_AUTH_URL: z.url({ protocol: /^https?$/ }),
    BETTER_AUTH_SECRET: z.string().min(32),
    GOOGLE_CLIENT_ID: optionalString,
    GOOGLE_CLIENT_SECRET: optionalString,
    RESEND_API_KEY: optionalString,
    EMAIL_FROM: z.preprocess(blankAsUndefined, z.email().optional()),
    DEV_LOG_OTP: z.enum(["true", "false"]).default("false"),
  })
  .refine(
    (env) => Boolean(env.GOOGLE_CLIENT_ID) === Boolean(env.GOOGLE_CLIENT_SECRET),
    { path: ["GOOGLE_CLIENT_ID"], message: "Configure as duas variáveis do Google." },
  )
  .refine(
    (env) => Boolean(env.RESEND_API_KEY) === Boolean(env.EMAIL_FROM),
    { path: ["RESEND_API_KEY"], message: "Configure a chave e o remetente do Resend." },
  );

export function getDatabaseUrl() {
  const result = databaseUrl.safeParse(process.env.DATABASE_URL);
  if (!result.success) {
    throw new Error("Configure DATABASE_URL com um endereço PostgreSQL válido.");
  }
  return result.data;
}

export function getAuthEnv() {
  const result = authEnv.safeParse(process.env);
  if (!result.success) {
    const fields = result.error.issues.map((issue) => issue.path.join("."));
    throw new Error(`Confira as variáveis de autenticação: ${fields.join(", ")}.`);
  }
  return result.data;
}
