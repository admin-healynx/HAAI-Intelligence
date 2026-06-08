/**
 * OTP Service
 * - Dev: logs OTP to console + returns in API response
 * - Prod: sends via MSG91 (India) SMS
 *
 * To enable SMS: set MSG91_AUTH_KEY and MSG91_TEMPLATE_ID in .env
 */

const OTP_TTL_MS = 5 * 60 * 1000; // 5 minutes

// ─── In-memory store (replace with Redis in multi-instance prod) ──────────
const otpStore = new Map<string, { otp: string; expiresAt: number; attempts: number }>();

export function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function storeOtp(phone: string, otp: string): void {
  otpStore.set(phone, {
    otp,
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0,
  });
}

export function verifyOtp(phone: string, otp: string): boolean {
  const stored = otpStore.get(phone);
  if (!stored) return false;
  if (stored.expiresAt < Date.now()) {
    otpStore.delete(phone);
    return false;
  }

  stored.attempts += 1;

  // Max 5 attempts per OTP
  if (stored.attempts > 5) {
    otpStore.delete(phone);
    return false;
  }

  if (stored.otp !== otp) return false;

  otpStore.delete(phone);
  return true;
}

/**
 * sendOtp — sends OTP via SMS in prod, logs in dev
 * Returns devOtp only in development mode
 */
export async function sendOtp(phone: string): Promise<{ devOtp?: string }> {
  const otp = generateOtp();
  storeOtp(phone, otp);

  const isDev = process.env.NODE_ENV !== "production";
  const authKey = process.env.MSG91_AUTH_KEY;
  const templateId = process.env.MSG91_TEMPLATE_ID;

  if (!isDev && authKey && templateId) {
    // ── MSG91 SMS (production) ─────────────────────────────────────────
    try {
      const res = await fetch("https://control.msg91.com/api/v5/otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "authkey": authKey,
        },
        body: JSON.stringify({
          template_id: templateId,
          mobile: `91${phone}`,
          otp,
        }),
      });

      if (!res.ok) {
        const err = await res.text();
        console.error("[OTP] MSG91 error:", err);
        throw new Error("SMS delivery failed");
      }

      console.log(`[OTP] SMS sent to +91${phone}`);
      return {};
    } catch (err) {
      console.error("[OTP] Send failed:", err);
      throw new Error("Could not send OTP. Please try again.");
    }
  }

  // ── Dev mode — log to console ──────────────────────────────────────────
  console.log(`\n┌─────────────────────────────────┐`);
  console.log(`│  DEV OTP for +91${phone}: ${otp}  │`);
  console.log(`└─────────────────────────────────┘\n`);

  return { devOtp: otp }; // returned to client only in dev
}
