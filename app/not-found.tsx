import Link from "next/link";
import { PublicShell } from "@/components/ui";
export default function NotFound() { return <PublicShell><div className="wrap page stack"><h1>This page does not exist</h1><p>The link may be old or mistyped.</p><div><Link className="btn" href="/">Go to the home page</Link></div></div></PublicShell>; }
