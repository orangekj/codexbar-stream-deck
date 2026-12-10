# CodexBar Stream Deck 애드온

[CodexBar](https://github.com/steipete/CodexBar)의 **주간 잔여 사용량**을 Stream Deck 버튼 하나에서 자동으로 순환 표시하는 비공식 macOS 플러그인입니다.

[English](README.md) · 한국어 · [日本語](README.ja.md)

> [!IMPORTANT]
> Stream Deck 플러그인 설치만으로는 동작하지 않습니다. CodexBar를 실행하고 기존 설정 파일에서 `shareUsageWithCLI`를 `true`로 한 번 설정해야 합니다. 이미 켜져 있다면 다시 설정할 필요는 없습니다. [설치 방법](#설치)을 확인하세요.

![예시 수치로 만든 CodexBar Weekly 소개 이미지](docs/images/01-overview.png)

## 기능

- Codex, Claude, Cursor, Antigravity의 Gemini에 주간 한도가 있으면 로고와 **남은 비율**을 표시합니다.
- 하나의 버튼에서 항목이 자동으로 바뀌며, 회전 간격은 **2~300초**로 설정할 수 있습니다. 기본값은 8초입니다.
- 조회 결과가 20분 이상 오래되면 주황색 점을 표시합니다. 데이터가 없으면 대시가 나타납니다.
- CodexBar의 로컬 사용량 캐시를 읽으며, 플러그인이 인증정보를 요청하거나 저장하지 않습니다.

버튼은 표시 전용입니다. 눌렀을 때 CodexBar가 열리거나 계정이 전환되지는 않습니다. 주간 한도가 없는 서비스는 표시하지 않습니다.

![한 버튼에서 순환되는 네 가지 예시 화면](docs/images/02-rotation.png)

이미지의 퍼센트는 **가상의 예시 값**입니다. 버튼 이미지는 플러그인의 실제 표시 코드를 사용해 만들었고, 설정 화면은 설명을 위한 삽화입니다.

## 필요 환경

- macOS 14 이상.
- Stream Deck 7.1 이상과 키가 있는 Stream Deck. Stream Deck +와 Stream Deck 7.6.1에서 확인했습니다.
- 서비스가 설정된 [CodexBar](https://github.com/steipete/CodexBar). 로컬 캐시는 CodexBar 0.84와 0.85에서 확인했습니다.

## 설치

1. [Releases](https://github.com/orangekj/codexbar-stream-deck/releases/latest)에서 `.streamDeckPlugin` 파일을 받아 열어 설치합니다.
2. CodexBar의 기존 설정 파일을 엽니다. 보통 `~/.codexbar/config.json` 또는 `~/.config/codexbar/config.json`에 있습니다. 사용자 지정 경로는 [CodexBar 안내](https://github.com/steipete/CodexBar/blob/main/docs/cli.md#configuration)를 참고하세요.
3. 기존 JSON 파일의 최상위에 `shareUsageWithCLI` 항목을 추가하거나 값을 `true`로 설정합니다. **기존 파일의 다른 내용은 유지하세요.** 설정과 인증정보가 들어 있을 수 있습니다. CodexBar가 갱신되면 로컬 캐시를 만듭니다.
4. Stream Deck에서 **CodexBar Weekly → Weekly Limits**를 빈 버튼에 추가합니다.
5. 버튼을 선택한 뒤 회전 간격에 2~300 사이의 정수를 입력하고 Enter를 누릅니다. 공개 버전의 설정 화면은 영어로 표시됩니다.

![회전 간격 설정을 설명하는 이미지](docs/images/03-settings.png)

대시가 표시되면 CodexBar 실행 상태, 로컬 캐시 공유 설정, 지원 서비스의 주간 사용량을 확인하세요. 주황색 점은 값이 20분 이상 갱신되지 않았다는 뜻입니다.

## 데이터와 개인정보

플러그인은 같은 Mac에 있는 `~/Library/Application Support/CodexBar/CLIUsageCache/usage.json`을 읽고 이미지를 Stream Deck에 전달합니다. CodexBar 설정 파일, 쿠키, API 키, 계정 식별자는 읽지 않으며, 사용량을 외부 서버에 보내지 않습니다. CodexBar 자체는 서비스의 사용량을 가져오기 위해 네트워크를 사용할 수 있습니다.

캐시에는 인증정보 대신 한도와 갱신 시각이 담깁니다. CodexBar의 캐시 규칙에 따라 모든 계정이나 서비스가 포함되지는 않을 수 있습니다. 자세한 내용은 [CodexBar 캐시 안내](https://github.com/steipete/CodexBar/blob/main/docs/cli.md#ssh-sessions-macos)를 참고하세요.

## 개발

```sh
node --test tests/*.test.cjs
npx --yes @elgato/cli validate com.kj.codexbar-weekly.sdPlugin
npx --yes @elgato/cli pack com.kj.codexbar-weekly.sdPlugin --output dist
```

테스트는 가상의 데이터만 사용합니다. macOS에서 `node scripts/render-previews.cjs`를 실행하면 예시 이미지를 다시 만들 수 있습니다.

## 출처

이 프로젝트는 독립적으로 제작되었으며 CodexBar, Elgato, OpenAI, Anthropic, Cursor, Google과 제휴하거나 공식 승인을 받은 제품이 아닙니다. 구성요소와 이미지의 출처는 [제3자 고지](THIRD_PARTY_NOTICES.md)를 확인하세요.

## 라이선스

이 프로젝트의 자체 코드는 [PolyForm Noncommercial License 1.0.0](LICENSE)을 따릅니다. 재배포 시 유지해야 할 출처는 [NOTICE](NOTICE)에 있습니다. 제3자 구성요소와 이미지는 각자의 라이선스와 상표권을 따릅니다. [제3자 고지](THIRD_PARTY_NOTICES.md)를 확인하세요.
