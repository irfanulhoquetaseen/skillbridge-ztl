import type { Metadata } from "next";
import { AppShell } from "@/components/ui";
import { ReviewScreen } from "@/components/screens/review";
export const metadata: Metadata = { title: "Proposal review" };
export default function Page() { return <AppShell><ReviewScreen /></AppShell>; }
