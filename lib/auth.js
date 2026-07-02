import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";

const SECRET = process.env.JWT_SECRET || "dev-insecure-secret";
const COOKIE = "sv_token";

export const PLAN_PRICE = { Basic: 9000, Standard: 24000, Premium: 48000 };

export const ROLES = ["super", "school_admin", "teacher", "student", "parent"];

export function hashPassword(plain) {
  return bcrypt.hashSync(plain, 10);
}
export function comparePassword(plain, hash) {
  return bcrypt.compareSync(plain, hash);
}

export function signToken(payload) {
  // payload: { id, role, schoolId, name, email }
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, SECRET);
  } catch {
    return null;
  }
}

export const COOKIE_NAME = COOKIE;

// Read the logged-in user from the cookie. Works in Server Components,
// Route Handlers, and Server Actions (App Router).
export function getSession() {
  const token = cookies().get(COOKIE)?.value;
  if (!token) return null;
  return verifyToken(token); // null if invalid/expired
}

// Throws-friendly guard for API routes
export function requireSession() {
  const s = getSession();
  if (!s) return null;
  return s;
}

export function can(session, role) {
  return session && session.role === role;
}
