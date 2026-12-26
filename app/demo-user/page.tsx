import type { Metadata } from "next";
import { DemoEntry } from "@/components/screens/demo";
export const metadata: Metadata = { title: "Student demo" };
export default function Page() { return <DemoEntry role="student" to="/app/match" title="Opening the student demo" lead="You are Rima, a final-year CSE student." action="Open the match screen" />; }
