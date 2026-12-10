# CodexBar Stream Deck Add-on v1.0.0

Initial public release.

- Automatically rotates weekly remaining percentages on a Stream Deck key.
- Supports Codex, Claude, Cursor, and Gemini via Antigravity when their eligible weekly readings are present in CodexBar's local cache.
- Lets you set the rotation interval between 2 and 300 seconds.
- Marks stale readings and shows a dash when no reading is available.

Requires macOS, Stream Deck 7.1 or later, and CodexBar with local usage sharing enabled. The key is display-only. See the README for setup and cache limitations.

**Required CodexBar setup:** Run CodexBar and set the top-level `shareUsageWithCLI` field to `true` in your existing CodexBar configuration. Keep the other configuration fields intact. If local usage sharing is already enabled, no additional CodexBar change is needed. See the [installation guide](https://github.com/orangekj/codexbar-stream-deck#install).

Original project code is licensed under PolyForm Noncommercial 1.0.0; third-party components retain their own terms.

## 한국어

CodexBar의 주간 잔여 사용량을 Stream Deck 버튼 하나에서 자동으로 순환 표시합니다. 회전 간격은 2~300초로 설정할 수 있습니다.

**CodexBar 설정 필요:** 기존 설정 파일의 최상위 `shareUsageWithCLI` 값을 `true`로 설정하고 CodexBar를 실행해 주세요. 이미 켜져 있으면 다시 설정할 필요가 없습니다. 기존 설정 파일의 다른 내용은 유지하세요. 자세한 내용은 [한국어 설치 안내](https://github.com/orangekj/codexbar-stream-deck/blob/main/README.ko.md#설치)를 확인하세요.

## 日本語

CodexBarの週間の残り使用率を1つのStream Deckキーに自動で切り替えて表示します。切り替え間隔は2～300秒に設定できます。

**CodexBarの設定が必要です:** 既存の設定ファイルのトップレベルで `shareUsageWithCLI` を `true` にし、CodexBarを起動してください。すでに有効な場合は再設定不要です。設定ファイルの他の内容は残してください。詳しくは[日本語のインストールガイド](https://github.com/orangekj/codexbar-stream-deck/blob/main/README.ja.md#インストール)をご覧ください。
