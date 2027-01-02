# dsh-ab-stat

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | **한국어** | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**DeepSeek Harness용 순수 TypeScript 결정론적 A/B 테스트 통계 엔진입니다. 카이제곱 SRM 검사, MDE/표본 크기 계산, z/Welch t 검정, Bonferroni/BH 다중 보정 및 조기 엿보기(Peeking) 경고를 제공합니다.**

> 호환성: DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 네이티브 의존성 없음

## 빠른 시작

```bash
dsh plugin --profile <name> add dsh-ab-stat
```

프로필에 `perrylink-ab-stat`가 마운트되었는지 확인한 뒤 대화에서 SRM 및 통계 검정을 실행하세요.

## 핵심 기능

- **사전 SRM 카이제곱 검정**: 실제 트래픽 분배가 기대 비율에서 벗어났는지 탐지합니다.
- **표본 크기 및 MDE 산출**: 기준 전환율, MDE, 유의수준, 검정력으로 필요 표본 수를 계산합니다.
- **정확한 가설 검정 및 다중 보정**: 이표본 비율 z 검정, Welch t 검정, Bonferroni/BH(FDR) 보정 및 피킹 가드를 지원합니다.

## 명령어 및 도구

| 도구명 | 권한/위험 | 용도 |
| --- | --- | --- |
| `ab_srm_check` | R0 (읽기 전용) | 카이제곱 SRM 분배 검사 실행 |
| `ab_sample_size` | R0 (읽기 전용) | 최소 표본 크기 및 예상 기간 계산 |
| `ab_analyze_metrics` | R0 (읽기 전용) | z 검정 또는 Welch t 검정으로 상승폭·p-value·신뢰구간 계산 |
| `ab_multiple_testing` | R0 (읽기 전용) | 다중 지표 p-value에 Bonferroni 및 BH(FDR) 보정 적용 |
| `ab_peeking_guard` | R0 (읽기 전용) | 조기 확인으로 인한 위양성 팽창 위험 평가 |

## 설정

추가 설정 키가 필요 없으며 `cordis.patch.yml`(Cordis ID: `perrylink-ab-stat`)로 자동 마운트됩니다.

## 보안 경계 및 제한 사항

- 모든 도구는 R0 읽기 전용 순수 수치 계산이며 네트워크 호출이나 DB 접근이 없습니다.
- 매우 작은 표본에서는 정확한 Fisher 검정 사용을 권장합니다.

## 개발 및 라이선스

```bash
pnpm install
pnpm run check
```

[Apache-2.0](LICENSE) 라이선스로 배포됩니다.
