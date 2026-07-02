import { getContext, requireRole } from "@/lib/access";
import { db, ser } from "@/lib/db";
import Topbar from "@/components/Topbar";
import UserAdmin from "@/components/UserAdmin";
import UsersTable from "@/components/UsersTable";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  const ctx = await getContext();
  requireRole(ctx, ["super"]);
  const users = ser(await db.findMany("user", {}, { orderBy: { createdAt: "desc" } })).map((u) => ({ _id: u._id, name: u.name, email: u.email, role: u.role, schoolId: u.schoolId }));
  const schools = ser(await db.findMany("school"));
  const schoolName = Object.fromEntries(schools.map((s) => [String(s._id), s.name]));

  return (
    <>
      <Topbar title="Users & Access" sub={`${users.length} accounts across the platform`}>
        <UserAdmin roles={["school_admin", "teacher", "student", "parent", "super"]} schools={JSON.parse(JSON.stringify(schools))} ctaLabel="Add User" />
      </Topbar>
      <UsersTable users={JSON.parse(JSON.stringify(users))} schools={JSON.parse(JSON.stringify(schools))} schoolName={schoolName} />
    </>
  );
}
