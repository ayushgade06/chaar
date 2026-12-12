import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ManagerLogin } from "@/components/manage/manager-login";
import { SiteHeader } from "@/components/site";
import { getSession } from "@/lib/session";
import { DEMO_MANAGER_PASSCODE } from "../../../db/demo";

export const metadata: Metadata = { title: "Society sign-in" };

export default function Page(props: PageProps<"/manage">) {
  return (
    <>
      <SiteHeader />
      <Suspense fallback={null}>
        <Gate {...props} />
      </Suspense>
    </>
  );
}

async function Gate({ searchParams }: PageProps<"/manage">) {
  const sp = await searchParams;
  const s = await getSession();
  const next = typeof sp.next === "string" && sp.next.startsWith("/s/") ? sp.next : null;
  if (s?.role === "manager" && s.societyId && (!next || next.startsWith(`/s/${s.societyId}`))) redirect(next ?? `/s/${s.societyId}`);
  if (s?.role === "superadmin") redirect(next ?? "/admin");
  return <ManagerLogin initialSociety={typeof sp.society === "string" ? sp.society : undefined} next={next ?? undefined} demoPasscode={DEMO_MANAGER_PASSCODE} />;
}
