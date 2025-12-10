import { eq, and, gt } from "drizzle-orm";
import { db } from "../db/connection";
import { otps } from "../db/schema";

export const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const createOTP = async (
  email: string,
  userId?: number
): Promise<string> => {
  const otpCode = generateOTP();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

  await db.insert(otps).values({
    email,
    userId,
    otp: otpCode,
    expiresAt,
  });

  return otpCode;
};

export const verifyOTP = async (
  email: string,
  otp: string
): Promise<boolean> => {
  const [otpRecord] = await db
    .select()
    .from(otps)
    .where(
      and(
        eq(otps.email, email),
        eq(otps.otp, otp),
        eq(otps.isValid, true),
        gt(otps.expiresAt, new Date())
      )
    )
    .limit(1);

  if (!otpRecord) return false;

  // Invalidate OTP after use
  await db
    .update(otps)
    .set({ isValid: false })
    .where(eq(otps.id, otpRecord.id));

  return true;
};

export const incrementOTPAttempts = async (
  email: string,
  otp: string
): Promise<void> => {
  const [otpRecord] = await db
    .select()
    .from(otps)
    .where(
      and(eq(otps.email, email), eq(otps.otp, otp), eq(otps.isValid, true))
    )
    .limit(1);

  if (otpRecord) {
    const newAttempts = (otpRecord.attempts ?? 0) + 1;

    if (newAttempts >= 3) {
      await db
        .update(otps)
        .set({ isValid: false })
        .where(eq(otps.id, otpRecord.id));
    } else {
      await db
        .update(otps)
        .set({ attempts: newAttempts })
        .where(eq(otps.id, otpRecord.id));
    }
  }
};
