import type { Metadata } from "next";
import { DemoEntry } from "@/components/screens/demo";
export const metadata: Metadata = { title: "Department demo" };
export default function Page() { return <DemoEntry role="head" to="/app/review" title="Opening the department demo" lead="You are the head of a CSE department." action="Open the review screen" />; }
