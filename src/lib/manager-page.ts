import "server-only";
import { notFound, redirect } from "next/navigation";
import { isUuid } from "./guard";
import { getSociety } from "./queries";
import { canManage, getSession } from "./session";

/** For /s/[id]/* pages: the society, or redirect to sign-in. */
export async function managerSociety(id: string, next: string) {
  if (!isUuid(id)) notFound();
  const session = await getSession();
  if (!canManage(session, id)) redirect(`/manage?society=${id}&next=${encodeURIComponent(next)}`);
  const soc = await getSociety(id);
  if (!soc) notFound();
  return soc;
}
