# AGENTS.md — Cathedral Latin Practice

## Overview
Static HTML/CSS/JS educational app for Cathedral High School Latin I (*LLPSI* Capitula I–IX), designed to embed cleanly inside Canvas LMS via `<iframe>`.

## Conventions
- Keep zero external runtime dependencies (pure vanilla HTML/CSS/JS).
- Do not include exact Fall Final Exam assessment nouns (`silva, lupus, oppidum, pāstor`) or regular verbs (`vocō, videō, dūcō, audiō`) in `data.js`.
- Always create a feature branch and open a Pull Request rather than pushing directly to `main`.
- Verify `data.js` morphology rules and syntax with `/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc` before committing.
