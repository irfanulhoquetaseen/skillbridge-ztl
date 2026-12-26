import type { Metadata, Viewport } from "next";
import { Anek_Bangla, Hind_Siliguri } from "next/font/google";
import "./globals.css";
const head = Anek_Bangla({ subsets: ["latin", "bengali"], variable: "--font-head", display: "swap" });
const body = Hind_Siliguri({ subsets: ["latin", "bengali"], weight: ["400", "500", "600"], variable: "--font-body", display: "swap" });
export const metadata: Metadata = { title: { default: "SkillBridge: see the gap between class and career", template: "%s | SkillBridge" }, description: "SkillBridge compares the skills employers ask for with the skills a university teaches, then helps students and departments close the gap." };
export const viewport: Viewport = { themeColor: "#EEF3F8" };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={`${head.variable} ${body.variable}`}><body>{children}</body></html>;
}
