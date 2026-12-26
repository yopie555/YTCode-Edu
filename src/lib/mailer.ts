export async function sendResetEmail(params: {
  to: string;
  name: string;
  resetUrl: string;
}): Promise<{ sent: boolean; provider: string }> {
  const resendKey = process.env.RESEND_API_KEY;
  const mailFrom = process.env.MAIL_FROM || "YTCode Edu <no-reply@ytcode.my.id>";

  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: mailFrom,
          to: [params.to],
          subject: "Atur Ulang Kata Sandi — YTCode Edu",
          html: `<p>Halo ${params.name},</p>
<p>Kami menerima permintaan untuk mengatur ulang kata sandi akun YTCode Edu Anda.</p>
<p><a href="${params.resetUrl}">Klik tautan ini untuk membuat kata sandi baru</a> (berlaku 1 jam).</p>
<p>Jika Anda tidak meminta pengaturan ulang kata sandi, abaikan email ini.</p>`,
        }),
      });
      if (res.ok) {
        return { sent: true, provider: "resend" };
      }
    } catch (err) {
      console.error("Failed to send reset email:", err);
    }
  }

  return { sent: false, provider: "none" };
}
