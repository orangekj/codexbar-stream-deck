# CodexBar Stream Deck アドオン

[CodexBar](https://github.com/steipete/CodexBar)の**週間の残り使用率**を、1つのStream Deckキーに自動で切り替えて表示する、macOS向けの非公式プラグインです。

[English](README.md) · [한국어](README.ko.md) · 日本語

Weekly Limits の **Data source** で選択します。初期値は **Local only** です。**Auto** はサービスごとに最新の値を選び、**Preferred Mac** は指定した Mac を優先します。値がない場合やリセット後はローカルの値を使います。**Selected Mac only** はローカルキャッシュ不要です。両方の CodexBar で iCloud 使用量スナップショットの同期を有効にし、一覧から Mac を選びます。新しい Mac の同期後は設定を開き直してください。複数アカウントでは最新の有効な値を使い、20分を超えた値にはオレンジの点が付きます。

同期モードはアカウント情報を含む可能性のある CodexBar の内部同期ファイルを読みます。端末名と ID で Mac を識別し、選択した ID を Stream Deck に保存します。内部形式は変更される場合があります。認証情報の共有は不要です。

![サンプル値を使用したCodexBar Weeklyの紹介画像](docs/images/01-overview.png)

## 機能

- CodexBarから対象となる週間データが取得できる場合、Codex、Claude、Cursor、Antigravity経由のGeminiの残り使用率をロゴとともに表示します。
- 1つのキーで各項目を自動的に切り替えます。切り替え間隔は **2～300秒**に設定でき、初期値は8秒です。
- データの更新から20分以上経過するとオレンジ色の点を表示します。データがない場合はダッシュを表示します。
- CodexBarで明示的に有効にしたローカル使用量キャッシュを読み込みます。プラグインが認証情報を要求・保存することはありません。

このキーは表示専用です。押してもCodexBarは開かず、アカウントも切り替わりません。週間データがないサービスは表示されません。

![1つのキーで切り替わる4つの表示例](docs/images/02-rotation.png)

画像中の数値は**架空のサンプル**です。キー画像はプラグインの表示コードで生成したプレビューで、実際のアカウントのスクリーンショットではありません。設定画面の画像は説明用のイラストです。

## 動作要件

- macOS 14以降。
- Stream Deck 7.1以降と、キーを備えたStream Deck。Stream Deck +とStream Deck 7.6.1で確認しました。
- サービスの設定が済んだ[CodexBar](https://github.com/steipete/CodexBar)。ローカルキャッシュはCodexBar 0.84と0.85で確認しました。

## インストール

1. [Releases](https://github.com/orangekj/codexbar-stream-deck/releases/latest)から `.streamDeckPlugin` ファイルをダウンロードして開き、Stream Deckにインストールします。
2. ローカルの値を使う場合のみ — CodexBarの既存の設定ファイルを開きます。通常は `~/.codexbar/config.json` または `~/.config/codexbar/config.json` です。独自の場所を使用している場合は[CodexBarの設定ガイド](https://github.com/steipete/CodexBar/blob/main/docs/cli.md#configuration)をご覧ください。
3. ローカルの値を使う場合のみ — 既存のJSONファイルのトップレベルに `shareUsageWithCLI` を追加するか、その値を `true` に設定します。設定や認証情報が含まれる場合があるため、**ファイルの他の内容は残してください**。CodexBarの更新後にローカルキャッシュが作成されます。
4. Stream Deckで **CodexBar Weekly → Weekly Limits** を空いているキーに追加します。
5. キーを選択し、切り替え間隔に2～300の整数を入力してEnterを押します。公開版の設定画面は英語で表示されます。

![切り替え間隔の設定を説明する画像](docs/images/03-settings.png)

ダッシュが表示される場合は、CodexBarが起動していること、ローカルキャッシュ共有が有効であること、対応サービスのいずれかに週間使用量があることを確認してください。オレンジ色の点は、データが20分以上更新されていないことを示します。

## データとプライバシー

ローカルデータの場所 `~/Library/Application Support/CodexBar/CLIUsageCache/usage.json`


キャッシュには認証情報ではなく、使用枠と更新時刻が保存されます。CodexBarのキャッシュ規則により、すべてのアカウントやサービスが含まれるとは限りません。詳しくは[CodexBarのキャッシュの説明](https://github.com/steipete/CodexBar/blob/main/docs/cli.md#ssh-sessions-macos)をご覧ください。

## 開発

```sh
node --test tests/*.test.cjs
npx --yes @elgato/cli validate com.kj.codexbar-weekly.sdPlugin
npx --yes @elgato/cli pack com.kj.codexbar-weekly.sdPlugin --output dist
```

テストには架空のデータを使用します。macOSで `node scripts/render-previews.cjs` を実行すると、プレビュー画像を再生成できます。

## 帰属

このプロジェクトは独立して制作されており、CodexBar、Elgato、OpenAI、Anthropic、Cursor、Googleとは提携しておらず、公式の承認も受けていません。コンポーネントと画像の出典は[第三者に関する通知](THIRD_PARTY_NOTICES.md)をご確認ください。

## ライセンス

このプロジェクトの独自コードには[PolyForm Noncommercial License 1.0.0](LICENSE)が適用されます。再配布時に保持する必要のある帰属表示は[NOTICE](NOTICE)に記載されています。第三者のコンポーネントと画像には、それぞれのライセンスと商標権が適用されます。詳しくは[第三者に関する通知](THIRD_PARTY_NOTICES.md)をご覧ください。
