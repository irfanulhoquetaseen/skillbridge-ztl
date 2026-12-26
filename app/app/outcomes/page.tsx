import type { Metadata } from "next";
import { AppShell } from "@/components/ui";
import { OutcomesScreen } from "@/components/screens/outcomes";
export const metadata: Metadata = { title: "Graduate outcomes" };
export default function Page() { return <AppShell><OutcomesScreen /></AppShell>; }
