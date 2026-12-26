import type { Metadata } from "next";
import { AppShell } from "@/components/ui";
import { HomeScreen } from "@/components/screens/home";
export const metadata: Metadata = { title: "App home" };
export default function Page() { return <AppShell><HomeScreen /></AppShell>; }
