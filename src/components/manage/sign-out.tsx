"use client";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";

export function SignOut() {
  const router = useRouter();
  return (
    <button type="button" onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); router.replace("/manage"); router.refresh(); }}
      className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-sm text-ink-2 hover:bg-paper-2 hover:text-ink">
      <LogOut className="size-4" /> Sign out
    </button>
  );
}
