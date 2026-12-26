import type { Metadata } from "next";
import { AppShell } from "@/components/ui";
import { JobsScreen } from "@/components/screens/jobs";
export const metadata: Metadata = { title: "Job posts" };
export default function Page() { return <AppShell><JobsScreen /></AppShell>; }
