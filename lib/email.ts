import { Resend } from "resend";

interface SendContactNotificationProps {
  name: string;
  email: string;
  message: string;
}

/**
 * Mengirim notifikasi email berisi pesan dari visitor ke email pemilik portfolio menggunakan Resend.
 */
export async function sendContactNotification({
  name,
  email,
  message,
}: SendContactNotificationProps) {
  const resendApiKey = process.env.RESEND_API_KEY;
  const fromEmail = process.env.RESEND_FROM_EMAIL;
  const receiverEmail = process.env.CONTACT_RECEIVER_EMAIL;

  // Cek apakah konfigurasi sudah lengkap di environment variables
  if (!resendApiKey || !fromEmail || !receiverEmail) {
    const missingKeys: string[] = [];
    if (!resendApiKey) missingKeys.push("RESEND_API_KEY");
    if (!fromEmail) missingKeys.push("RESEND_FROM_EMAIL");
    if (!receiverEmail) missingKeys.push("CONTACT_RECEIVER_EMAIL");

    throw new Error(
      `Konfigurasi Resend belum lengkap. Harap isi environment variables berikut: ${missingKeys.join(", ")}`,
    );
  }

  const resend = new Resend(resendApiKey);
  const timestamp = new Date().toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    dateStyle: "full",
    timeStyle: "medium",
  });

  // Format body email berupa plain text sederhana untuk menghindari HTML injection
  const textBody = `Halo,

Ada pesan baru masuk melalui contact form di website portfolio Anda.

Rincian Pesan:
------------------------------------------
Nama Pengirim  : ${name}
Email Pengirim : ${email}
Waktu Kirim    : ${timestamp} WIB

Isi Pesan:
------------------------------------------
${message}
------------------------------------------

Catatan: Anda dapat membalas email ini secara langsung (reply-to) untuk merespons pengirim.`;

  const response = await resend.emails.send({
    from: fromEmail,
    to: receiverEmail,
    subject: `[Portfolio Contact] Pesan Baru dari ${name}`,
    replyTo: email,
    text: textBody,
  });

  if (response.error) {
    throw new Error(
      response.error.message || "Terjadi kesalahan pada Resend API",
    );
  }

  return response.data;
}
