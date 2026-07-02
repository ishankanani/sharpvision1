import { getContext, requireFeature } from "@/lib/access";
import Topbar from "@/components/Topbar";
import AttendanceClient from "@/components/AttendanceClient";

export const dynamic = "force-dynamic";

export default async function AttendancePage() {
  const ctx = await getContext();
  await requireFeature(ctx, "attendance");
  return (
    <>
      <Topbar title="Attendance" sub={ctx.session.role === "teacher" ? "Mark attendance for the classes you teach" : "Mark attendance by class and date"} />
      <AttendanceClient role={ctx.session.role} />
    </>
  );
}
