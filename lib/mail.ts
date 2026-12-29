import "server-only";
import { APIError } from "better-auth/api";
import { Resend } from "resend";
import type { getAuthEnv } from "./env";

export function createAccessCodeSender(env: ReturnType<typeof getAuthEnv>) {
  const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : undefined;
  const from = env.EMAIL_FROM;
  const logDevelopmentCode =
    process.env.NODE_ENV === "development" && env.DEV_LOG_OTP === "true";

  return async ({ email, otp, type }: { email: string; otp: string; type: string }) => {
    if (type !== "sign-in") {
      throw new APIError("BAD_REQUEST", { message: "Tipo de código indisponível." });
    }

    if (logDevelopmentCode) {
      console.info("[SouMike] Código de acesso de desenvolvimento:", otp);
      return;
    }

    if (!resend || !from) {
      throw new APIError("SERVICE_UNAVAILABLE", { message: "Envio de e-mail indisponível." });
    }

    const { error } = await resend.emails.send({
      from: `SouMike <${from}>`,
      to: email,
      subject: "Seu código de acesso ao SouMike",
      text: `Seu código de acesso é ${otp}. Ele expira em 5 minutos. Ignore esta mensagem se você não solicitou o acesso.`,
      html: `<div style="max-width:480px;margin:auto;padding:24px;font:16px system-ui;color:#15251e">
        <strong>SouMike</strong>
        <h1>Seu código de acesso</h1>
        <p style="font-size:30px;letter-spacing:0.2em"><strong>${otp}</strong></p>
        <p>O código expira em 5 minutos.</p>
        <p>Ignore esta mensagem se você não solicitou o acesso.</p>
      </div>`,
    });

    if (error) {
      throw new APIError("SERVICE_UNAVAILABLE", { message: "Envio de e-mail indisponível." });
    }
  };
}
