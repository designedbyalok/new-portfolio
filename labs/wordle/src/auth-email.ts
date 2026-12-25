// Sends the 6-digit sign-in code. Production uses Resend with a sending-only
// key; with no key, development prints the code instead (see AuthApi).

export interface CodeMessage {
  email: string;
  code: string;
}

export type SendCode = (message: CodeMessage) => Promise<void>;

export function resendSender(apiKey: string, fetcher: typeof fetch = fetch): SendCode {
  return async ({ email, code }) => {
    const title = "Your Guesswork sign-in code";
    const footer = "This code expires in 10 minutes. If you didn’t request it, you can ignore this email.";
    const response = await fetcher("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: "Guesswork <accounts@designedbyalok.com>",
        to: [email],
        subject: title,
        text: `${title}\n\nEnter this code in Guesswork: ${code}\n\n${footer}`,
        html: `<div style="margin:auto;max-width:440px;padding:32px;color:#1c1b1a;font-family:Helvetica,Arial,sans-serif">
          <strong>Guesswork</strong><h1 style="font-size:24px">${title}</h1>
          <p>Enter this code in the app.</p>
          <p style="font-size:34px;font-weight:700;letter-spacing:6px;padding:22px;text-align:center;background:#f4f1ec;border-radius:18px">${code}</p>
          <p style="color:#6b6762;line-height:1.5">${footer}</p></div>`,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error(`Email delivery failed (${response.status})`);
  };
}
