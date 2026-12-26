import type { Metadata } from "next";
import { AppShell } from "@/components/ui";
import { CurriculumScreen } from "@/components/screens/curriculum";
export const metadata: Metadata = { title: "Curriculum gaps" };
export default function Page() { return <AppShell><CurriculumScreen /></AppShell>; }
