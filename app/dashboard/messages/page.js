import { getContext, requireFeature } from "@/lib/access";
import Topbar from "@/components/Topbar";
import MessagesClient from "@/components/MessagesClient";

export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const ctx = await getContext();
  await requireFeature(ctx, "messaging");
  return (
    <>
      <Topbar title="Messages" sub="Talk to teachers, students and parents in your school" />
      <MessagesClient />
    </>
  );
}
