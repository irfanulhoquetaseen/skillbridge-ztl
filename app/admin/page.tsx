import type { Metadata } from "next";
import { AppShell } from "@/components/ui";
import { AdminScreen } from "@/components/screens/admin";
export const metadata: Metadata = { title: "Admin" };
export default function Page() { return <AppShell><AdminScreen /></AppShell>; }
