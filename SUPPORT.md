# Support

Need help with Gambitra? Start here.

## Quick answers

- **Do I need an account?** No. Gambitra is local-first — open
  https://gambitra.vercel.app and play. Your games, stats, streaks, and
  library save automatically in your browser.
- **Where is my data?** In your browser's localStorage on that device.
  Nothing is uploaded. To move to another device or browser, use
  **Settings → Data → Export backup**, then import it there.
- **I cleared my browser data and lost my stats.** Local data can't be
  recovered after clearing — export a backup regularly if your history
  matters to you.
- **Can I play online against other people?** Not yet. Play is vs the
  built-in engine or a friend on the same device. Analysis, hints, and
  Game Review use real Stockfish.
- **Does it work offline?** Yes — install it as a PWA (browser menu →
  "Add to Home Screen" / "Install app") and the shell, puzzles, and engine
  are cached for offline use.
- **The engine/hint won't load.** Hard-refresh once (the Stockfish worker is
  cached by the service worker after first load). If it still fails, the UI
  will say so honestly instead of inventing an evaluation — please report it.

## Still stuck?

- 🐛 **Bug?** [Open a bug report](https://github.com/MikeyMadeIt/gambitra/issues/new?template=bug_report.yml)
  with your device, browser, and steps to reproduce.
- 💡 **Idea?** [Request a feature](https://github.com/MikeyMadeIt/gambitra/issues/new?template=feature_request.yml).
- 🔒 **Security issue?** See [SECURITY.md](SECURITY.md) — please report privately.
- 🤝 **Want to contribute?** See [CONTRIBUTING.md](CONTRIBUTING.md).

Before filing, check the [live app](https://gambitra.vercel.app) — your issue
may already be fixed in the latest release.
