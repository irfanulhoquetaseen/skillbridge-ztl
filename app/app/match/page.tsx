import type { Metadata } from "next";
import { AppShell } from "@/components/ui";
import { MatchScreen } from "@/components/screens/match";
export const metadata: Metadata = { title: "Match score" };
export default function Page() { return <AppShell><MatchScreen /></AppShell>; }
