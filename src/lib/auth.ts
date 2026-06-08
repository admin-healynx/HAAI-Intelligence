import jwt from "jsonwebtoken";
import { prisma } from "./db";

const JWT_SECRET = process.env.JWT_SECRET!;
const TOKEN_EXPIRY = 7 * 24 * 60 * 60; // 7 days in seconds

export interface TokenPayload {
  userId: string;
  phone: string;
}

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch {
    return null;
  }
}

export async function getUserFromToken(token: string) {
  const payload = verifyToken(token);
  if (!payload) return null;

  const session = await prisma.session.findUnique({
    where: { token },
    include: { user: { include: { profile: true } } },
  });

  if (!session || session.expiresAt < new Date()) return null;
  return session.user;
}

export async function createSession(userId: string, phone: string) {
  const token = signToken({ userId, phone });
  const expiresAt = new Date(Date.now() + TOKEN_EXPIRY * 1000);

  await prisma.session.create({
    data: { userId, token, expiresAt },
  });

  return token;
}

export async function deleteSession(token: string) {
  await prisma.session.deleteMany({ where: { token } });
}

// In-memory OTP store for dev (replace with Redis/SMS in prod)
const otpStore = new Map<string, { otp: string; expiresAt: number }>();

export function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function storeOtp(phone: string, otp: string): void {
  otpStore.set(phone, { otp, expiresAt: Date.now() + 5 * 60 * 1000 }); // 5 min
  console.log(`[DEV] OTP for ${phone}: ${otp}`); // Log in dev
}

export function verifyOtp(phone: string, otp: string): boolean {
  const stored = otpStore.get(phone);
  if (!stored) return false;
  if (stored.expiresAt < Date.now()) { otpStore.delete(phone); return false; }
  if (stored.otp !== otp) return false;
  otpStore.delete(phone);
  return true;
}
