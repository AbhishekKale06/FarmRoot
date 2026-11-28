export default async function verifyEmail(
  email: string,
  token: string
): Promise<boolean> {
  if (!email || !token) return false;

  // Placeholder implementation: keep API flow working even without SMTP config.
  // You can replace this with nodemailer/sendgrid integration later.
  console.log(`Verification token for ${email}: ${token}`);
  return true;
}
