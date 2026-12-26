# CodexBar Weekly v1.1.0

Choose **Data source** on the Weekly Limits key. **Local only** is the default. **Auto** takes the newest reading per provider across Macs. **Preferred Mac** uses the chosen Mac first, then local data for missing or reset windows. **Selected Mac only** needs no local CLI cache. Enable iCloud usage snapshot sync in CodexBar on both Macs and choose a Mac from the list. Reopen the inspector after a new Mac syncs. With multiple accounts the latest eligible reading wins per provider. An orange dot marks readings older than 20 minutes, even when preferred.

Sync modes read CodexBar’s private local sync file (`com.steipete.codexbar/sync/engine-state.json` under Application Support). It may contain account metadata. The plugin uses device names and IDs for selection and usage windows for display. Stream Deck saves the selected device ID. The file format may change with CodexBar updates. No direct cloud requests or credential sharing are required.

Weekly Limits의 **Data source**에서 선택하세요. 기본값은 **Local only**입니다. **Auto**는 서비스별로 가장 최근 값을, **Preferred Mac**은 지정한 Mac의 값을 우선합니다. 지정한 값이 없거나 초기화 시각이 지났으면 로컬 값을 사용합니다. **Selected Mac only**는 로컬 캐시 없이도 됩니다. 양쪽 CodexBar에서 iCloud 사용량 스냅샷 동기화를 켜고 목록에서 Mac을 선택하세요. 새 Mac이 동기화되면 설정을 다시 여세요. 여러 계정 중 서비스별 최신 유효 값을 사용하며 20분이 지나면 주황색 점이 표시됩니다.

동기화 모드는 계정 정보가 포함될 수 있는 CodexBar 내부 동기화 파일을 읽습니다. 기기 이름과 ID로 Mac을 구분하며 선택한 ID는 Stream Deck 설정에 저장합니다. 내부 형식은 변경될 수 있습니다. 인증정보 공유는 필요 없습니다.

Weekly Limits の **Data source** で選択します。初期値は **Local only** です。**Auto** はサービスごとに最新の値を選び、**Preferred Mac** は指定した Mac を優先します。値がない場合やリセット後はローカルの値を使います。**Selected Mac only** はローカルキャッシュ不要です。両方の CodexBar で iCloud 使用量スナップショットの同期を有効にし、一覧から Mac を選びます。新しい Mac の同期後は設定を開き直してください。複数アカウントでは最新の有効な値を使い、20分を超えた値にはオレンジの点が付きます。

同期モードはアカウント情報を含む可能性のある CodexBar の内部同期ファイルを読みます。端末名と ID で Mac を識別し、選択した ID を Stream Deck に保存します。内部形式は変更される場合があります。認証情報の共有は不要です。
