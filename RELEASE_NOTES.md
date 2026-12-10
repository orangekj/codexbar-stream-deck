# CodexBar Stream Deck Add-on v1.0.0

Initial public release.

- Automatically rotates weekly remaining percentages on a Stream Deck key.
- Supports Codex, Claude, Cursor, and Gemini via Antigravity when their eligible weekly readings are present in CodexBar's local cache.
- Lets you set the rotation interval between 2 and 300 seconds.
- Marks stale readings and shows a dash when no reading is available.

Requires macOS, Stream Deck 7.1 or later, and CodexBar with local usage sharing enabled. The key is display-only. See the README for setup and cache limitations.

**Required CodexBar setup:** Run CodexBar and set the top-level `shareUsageWithCLI` field to `true` in your existing CodexBar configuration. Keep the other configuration fields intact. If local usage sharing is already enabled, no additional CodexBar change is needed. See the [installation guide](https://github.com/orangekj/codexbar-stream-deck#install).

Original project code is licensed under PolyForm Noncommercial 1.0.0; third-party components retain their own terms.
