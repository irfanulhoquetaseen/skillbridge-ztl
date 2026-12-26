import type { Metadata } from "next";
import { AppShell } from "@/components/ui";
import { AuditScreen } from "@/components/screens/audit";
export const metadata: Metadata = { title: "Audit log" };
export default function Page() { return <AppShell><AuditScreen /></AppShell>; }
