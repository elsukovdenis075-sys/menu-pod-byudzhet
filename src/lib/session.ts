import { cookies } from "next/headers";
import { createSession, getSession } from "./db";
import type { SessionRecord } from "./types";

export const SESSION_COOKIE = "sm_session";

export async function getOrCreateSession(): Promise<SessionRecord> {
  const jar = await cookies();
  const existing = jar.get(SESSION_COOKIE)?.value;
  if (existing) {
    const session = getSession(existing);
    if (session) return session;
  }
  const session = createSession();
  jar.set(SESSION_COOKIE, session.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 180,
  });
  return session;
}

export async function readSession(): Promise<SessionRecord | null> {
  const jar = await cookies();
  const existing = jar.get(SESSION_COOKIE)?.value;
  return existing ? getSession(existing) : null;
}
