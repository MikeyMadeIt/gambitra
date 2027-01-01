# Security Policy

## Supported versions

Only the latest deployed version of Gambitra is supported. The live app at
https://gambitra.vercel.app always runs the newest release, so fixes land
there first.

| Version | Supported |
|---|---|
| Latest (live) | ✅ |
| Older builds | ❌ |

## Reporting a vulnerability

Gambitra is local-first: no accounts, no server-side user data, no tracking.
Your games and stats live in your browser's localStorage. That keeps the
attack surface small, but bugs still matter — for example anything that could
corrupt saved data, break out of the app through imported PGN/FEN/backup
files, or execute unexpected code.

If you find a security issue:

1. **Do not open a public issue with exploit details.**
2. Use GitHub's private vulnerability reporting:
   [Report a vulnerability](https://github.com/MikeyMadeIt/gambitra/security/advisories/new)
   (Security tab → "Report a vulnerability").
3. Include steps to reproduce, the browser/device, and what data or behavior
   is affected.

You'll get an acknowledgement as soon as possible, and a fix or a clear
explanation of why it isn't exploitable. Please give a reasonable window to
ship a fix before disclosing publicly.

## Scope notes

- Imported files (PGN, FEN, backup JSON) are parsed locally and validated;
  report anything that bypasses that validation.
- Stockfish runs in a Web Worker from `public/engine/`; engine crashes that
  only affect your own tab are bugs, not vulnerabilities — file those as
  regular issues.
- There are no credentials, tokens, or personal data on any server, so there
  is nothing to leak server-side by design.
