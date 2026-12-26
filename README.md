# CodexBar Stream Deck Add-on

An unofficial macOS Stream Deck plugin that shows **weekly remaining usage** from [CodexBar](https://github.com/steipete/CodexBar). One key automatically rotates through available provider limits, using the provider logo and a percentage.

English · [한국어](README.ko.md) · [日本語](README.ja.md)

Choose **Data source** on the Weekly Limits key. **Local only** is the default. **Auto** takes the newest reading per provider across Macs. **Preferred Mac** uses the chosen Mac first, then local data for missing or reset windows. **Selected Mac only** needs no local CLI cache. Enable iCloud usage snapshot sync in CodexBar on both Macs and choose a Mac from the list. Reopen the inspector after a new Mac syncs. With multiple accounts the latest eligible reading wins per provider. An orange dot marks readings older than 20 minutes, even when preferred.

Sync modes read CodexBar’s private local sync file (`com.steipete.codexbar/sync/engine-state.json` under Application Support). It may contain account metadata. The plugin uses device names and IDs for selection and usage windows for display. Stream Deck saves the selected device ID. The file format may change with CodexBar updates. No direct cloud requests or credential sharing are required.

![Overview of CodexBar Weekly with example usage](docs/images/01-overview.png)

## What it does

- Shows weekly remaining percentages for Codex, Claude, Cursor, and Gemini via Antigravity when CodexBar provides an eligible weekly window.
- Rotates the available views on one key. The interval can be set from **2 to 300 seconds**; the default is 8 seconds.
- Shows an orange dot when a reading is more than 20 minutes old. A dash means no reading is available.
- Reads CodexBar's opt-in local usage cache. It does not ask for or store your credentials.

This action is display-only: pressing the key does not open CodexBar or change the active account. Providers without a weekly window are not shown.

![Four example views from a single rotating key](docs/images/02-rotation.png)

The key images above are rendered using the plugin's own display code with **fictional example percentages**. They are previews, not screenshots of a real account. The settings image below is an illustration of the controls.

## Requirements

- macOS 14 or later, for CodexBar.
- Stream Deck 7.1 or later and a supported Stream Deck key. Tested on Stream Deck + with Stream Deck 7.6.1.
- [CodexBar](https://github.com/steipete/CodexBar) running with providers configured. The local cache feature was tested with CodexBar 0.84 and 0.85.

## Install

1. Download the `.streamDeckPlugin` file from [Releases](https://github.com/orangekj/codexbar-stream-deck/releases/latest) and open it to install the plugin in Stream Deck.
2. For local readings only — Open CodexBar's existing configuration file. Depending on your installation, it is usually `~/.codexbar/config.json` or `~/.config/codexbar/config.json`; see the [CodexBar configuration guide](https://github.com/steipete/CodexBar/blob/main/docs/cli.md#configuration) if you use a custom path.
3. For local readings only — Add or set the top-level `shareUsageWithCLI` field to `true` in the existing JSON object. **Keep the rest of the file intact**: it may contain settings and credentials. CodexBar writes its local cache after it refreshes.
4. In Stream Deck, add **CodexBar Weekly → Weekly Limits** to a key.
5. Select the key in the Stream Deck app to change the rotation interval. Enter a whole number between 2 and 300 and press Enter.

![Illustration of the rotation interval setting](docs/images/03-settings.png)

If the key shows a dash, check that CodexBar is running, local cache sharing is enabled, and at least one supported provider has a weekly usage reading. An orange dot means the displayed reading is older than 20 minutes.

## Data and privacy

Local readings come from `~/Library/Application Support/CodexBar/CLIUsageCache/usage.json`


The opt-in cache is created by CodexBar and contains rate windows and update times rather than credentials. It does not necessarily include every account or provider; availability depends on CodexBar's cache rules. See the [CodexBar CLI cache documentation](https://github.com/steipete/CodexBar/blob/main/docs/cli.md#ssh-sessions-macos).

## Develop

```sh
node --test tests/*.test.cjs
npx --yes @elgato/cli validate com.kj.codexbar-weekly.sdPlugin
npx --yes @elgato/cli pack com.kj.codexbar-weekly.sdPlugin --output dist
```

Tests use synthetic data and do not read the signed-in user's CodexBar cache. Preview images can be regenerated on macOS with `node scripts/render-previews.cjs`.

## Attribution

This is an independent project; it is not affiliated with or endorsed by CodexBar, Elgato, OpenAI, Anthropic, Cursor, or Google. See [third-party notices](THIRD_PARTY_NOTICES.md) for bundled UI components and provider artwork.

## License

The original project code is available under the [PolyForm Noncommercial License 1.0.0](LICENSE). The required attribution is in [NOTICE](NOTICE). Third-party components and artwork retain their own licenses and trademark rights; see [third-party notices](THIRD_PARTY_NOTICES.md).
