"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import type { Role } from "@/lib/domain";
import { setRole, useStore } from "@/lib/store";
import { PublicShell } from "../ui";
export function DemoEntry({ role, to, title, lead, action }: { role: Role; to: string; title: string; lead: string; action: string }) {
  const s = useStore(), router = useRouter();
  useEffect(() => { if (s.ready) { setRole(role); router.replace(to); } }, [s.ready, role, to, router]);
  return <PublicShell><div className="wrap page stack"><h1>{title}</h1><p>{lead} No sign-in is needed. This role is simulated.</p><div><Link className="btn lg" href={`${to}?role=${role}`}>{action}</Link></div></div></PublicShell>;
}
