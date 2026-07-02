import { redirect } from "next/navigation";
import { getContext } from "@/lib/access";
import Sidebar from "@/components/Sidebar";
import PageTransition from "@/components/PageTransition";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }) {
  const ctx = await getContext();
  if (!ctx) redirect("/login");
  return (
    <div className="flex min-h-screen">
      <Sidebar session={ctx.session} nav={ctx.nav} planName={ctx.plan?.name} />
      <main className="flex-1 px-4 md:px-8 py-6 pb-20 overflow-x-hidden">
        <PageTransition>{children}</PageTransition>
      </main>
    </div>
  );
}
