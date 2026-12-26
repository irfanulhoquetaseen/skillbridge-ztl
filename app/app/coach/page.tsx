import type { Metadata } from "next";
import { AppShell } from "@/components/ui";
import { CoachScreen } from "@/components/screens/coach";
export const metadata: Metadata = { title: "Career coach" };
export default function Page() { return <AppShell><CoachScreen /></AppShell>; }
