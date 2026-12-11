# Personal projects

## Career Suite: my professional facts, checked once and used everywhere
Side project · 2026 · TypeScript, React, Node, Python · built with coding agents
Source: https://github.com/i3ur/career-suite

One checked place for my professional facts, and tools that build on it: CVs, job applications and learning.

- All my career facts live once in a checked **Evidence Bank** on my own computer. A CV is picked, not written: every line is an approved wording of the facts it cites, word for word.
- For each job description the suite lists the requirements and rates the fit (strong, partial or gap) with the facts behind each rating. A missing fact becomes a new bank entry first, from my own words.
- Each CV draft gets a code check of exact facts and an LLM judge that flags lines saying more than their facts. Only I approve it; then it exports to PDF and DOCX. Hand edits on sent CVs come back as proposed better wordings.
- Around it: an applications tracker with interview prep packs, a gap checker service, and a self-education library. A coding agent runs each step through skills when I ask in chat.
- Privacy by design: personal data stays in a local data folder outside the repo, and commit hooks block personal terms and secrets, so the code can be public.

Tags: TypeScript, React, Node.js, Python, Zod, Vite, Vitest, LLM, coding agents

## Stash: hand-run Google Drive backups with a verified offline copy
Side project · 2026 · C++, Qt 6, QML · built with coding agents
Source: https://github.com/i3ur/stash

Replacing a backup habit I never kept up.

- A small desktop app and CLI that mirrors Google Drive (or any rclone remote) into a local folder, only when I start it. Nothing is ever written back to Drive.
- Nothing a backup finds changed or deleted is thrown away: the old copy moves to a dated archive first, so a mistaken delete or a bad reorganisation on Drive can be undone.
- **Export** copies everything to a USB disk, never deletes there, and checks every file against the original by checksum. It warns when the disk isn't LUKS-encrypted or the last export is over 30 days old.
- Every command has `--json` output, and `stash skill install` writes an agent skill that teaches a coding agent to run, check and restore the backups safely.

Tags: C++, Qt 6, QML, rclone, Linux, Qt Test, coding agents

## Lead Week: a simulator for your first eight weeks as a tech lead
Side project · 2026 · HTML, CSS, JavaScript · runs on Claude Artifacts
Source: https://github.com/i3ur/lead-week

A safe place to make the first mistakes of leading engineers.

- You join a fictional fintech as tech lead of a payments team and have eight weeks to earn trust, ship a risky migration and keep your people. Each week mixes 1:1s, Slack threads, group decisions, an outage, a hire and an interview.
- No multiple choice: you type what you'd actually say, and Claude plays every character. Each one has a hidden state (a fear, a grudge, a worry), and trust rises or falls with how well you listen. Decisions from week 2 come back in week 5.
- A coach debriefs every scene, and a weekly mentor session checks your guesses about what people weren't saying. Growth is tracked across 13 skills in four areas (people, delivery, technical judgment, crisis), with practice drills that never touch the campaign.
- A single self-contained `index.html` with no build step and no dependencies; progress is stored per user and can be downloaded as a file.

Tags: JavaScript, HTML, CSS, Claude, LLM, prompt design
