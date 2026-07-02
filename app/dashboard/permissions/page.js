import { getContext, requireRole } from "@/lib/access";
import Topbar from "@/components/Topbar";
import PermissionEditor from "@/components/PermissionEditor";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function PermissionsPage() {
  const ctx = await getContext();
  requireRole(ctx, ["school_admin"]);
  const planFeatures = ctx.plan?.features || [];

  return (
    <>
      <Topbar title="Role Access" sub="Choose which of your plan's modules each role can use" />
      {!ctx.plan ? (
        <div className="card p-6">
          <p className="text-ink-soft">You don't have an active membership yet. </p>
          <Link href="/dashboard/membership" className="btn-primary mt-3 inline-flex">Choose a plan →</Link>
        </div>
      ) : (
        <PermissionEditor planFeatures={planFeatures} current={JSON.parse(JSON.stringify(ctx.school?.rolePermissions || {}))} />
      )}
    </>
  );
}
