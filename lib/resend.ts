// Resend email integration — configure RESEND_API_KEY in .env.local to enable
const resendApiKey = process.env.RESEND_API_KEY

export async function sendEmail(opts: {
  to: string
  subject: string
  html: string
  from?: string
}) {
  if (!resendApiKey) {
    console.warn("[resend] RESEND_API_KEY not set — email not sent:", opts.subject)
    return { id: "stub" }
  }
  const { Resend } = await import("resend")
  const resend = new Resend(resendApiKey)
  return resend.emails.send({
    from: opts.from ?? "DriveReady <noreply@driveready.app>",
    to: opts.to,
    subject: opts.subject,
    html: opts.html,
  })
}
