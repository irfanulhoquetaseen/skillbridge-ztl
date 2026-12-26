import type { Metadata } from "next";
import fs from "fs";
import path from "path";
import { PublicShell, PageHead, CopyButton } from "@/components/ui";

export const metadata: Metadata = { title: "Build prompt" };
export const dynamic = "force-static";

let text = "";
let missing = false;
try {
  text = fs.readFileSync(path.join(process.cwd(), "MASTER_PROMPT.txt"), "utf8");
} catch {
  missing = true;
}

export default function Page() {
  return (
    <PublicShell>
      <div className="wrap page">
        <PageHead title="Build prompt" lead="The build prompt this app was made from, shown exactly as written." />
        {missing ? (
          <p className="note bad" role="alert">MASTER_PROMPT.txt was not found at build time, so it cannot be shown.</p>
        ) : (
          <div className="stack s16">
            <div><CopyButton text={text} label="Copy prompt" /></div>
            <pre className="raw">{text}</pre>
          </div>
        )}
      </div>
    </PublicShell>
  );
}
