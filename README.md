# SkillBridge
Compares the skills employers ask for with the skills a university teaches, then helps students and departments close the gap. All data is synthetic.

    npm install
    npm run dev
    npm test
    npm run build

Optional live AI for the job reader: set ANTHROPIC_API_KEY and AI_MODEL on the server. Without them the app uses Rules mode.

Live: https://skillbridge-ztl.vercel.app

## Test results (26 December 2026, Dhaka time)
| Test | Result | Where |
|---|---|---|
| Unit tests | 26 of 26 | Local, 17:47 |
| F1 to F10 in a fresh browser | 10 of 10 | Live site, 17:49 |
| 21 routes at 1440px and 360px | 21 of 21 | Live site, 17:49 |
| Labelled extraction posts (F10), Rules mode | 11 of 12 | Live site, 17:49 |
| Live AI, request limit, screen reader, measured contrast | Not tested | |

Known limits: data is synthetic, roles are simulated, and only the job reader can call a live model.
