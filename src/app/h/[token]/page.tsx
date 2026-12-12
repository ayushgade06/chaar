import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { householdCard } from "@/lib/queries";
import { HouseholdCardView } from "@/components/household-card";
import { Skeleton } from "@/components/ui";

export const metadata: Metadata = { title: "Your waste report card", robots: { index: false } };

export default function Page({ params }: PageProps<"/h/[token]">) {
  return (
    <Suspense fallback={<div className="mx-auto w-full max-w-md space-y-4 p-5"><Skeleton className="h-8 w-40" /><Skeleton className="h-64" /><Skeleton className="h-32" /></div>}>
      <Card params={params} />
    </Suspense>
  );
}

async function Card({ params }: { params: PageProps<"/h/[token]">["params"] }) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{22}$/.test(token)) notFound();
  const card = await householdCard(token);
  if (!card) notFound();
  return <HouseholdCardView card={card} token={token} />;
}
