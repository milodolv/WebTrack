import { cookies } from "next/headers";
import { prisma } from "./prisma";
import {
  createSessionToken,
  verifySessionToken,
  COOKIE_NAME,
  type SessionPayload,
} from "./auth-session";

export type { SessionPayload };
export { COOKIE_NAME, createSessionToken };

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function requireAuth(): Promise<SessionPayload> {
  const session = await getSession();
  if (!session) throw new Error("Unauthorized");
  return session;
}

export async function verifyCredentials(
  email: string,
  password: string
): Promise<SessionPayload | null> {
  const bcrypt = await import("bcryptjs");
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return null;
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) return null;
  return { userId: user.id, email: user.email };
}
