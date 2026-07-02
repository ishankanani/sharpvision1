import { signToken, COOKIE_NAME } from "@/lib/auth";

export function attachAuthCookie(res, user) {
  const token = signToken({
    id: user.id,
    role: user.role,
    schoolId: user.schoolId || null,
    linkedStudentId: user.linkedStudentId || null,
    name: user.name,
    email: user.email,
  });
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true, secure: process.env.NODE_ENV === "production",
    sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
