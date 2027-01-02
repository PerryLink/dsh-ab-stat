# dsh-ab-stat

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | [Français](README-fr.md) | **Deutsch** | [Русский](README-ru.md)

**Deterministische A/B-Test-Statistik-Engine in reinem TypeScript für DeepSeek Harness: Chi-Quadrat-SRM-Prüfung, Stichprobengröße/MDE, Zweistichproben-z-Test, Welch-t-Test, Bonferroni/BH-FDR-Korrektur und Peeking-Guard.**

> Kompatibilität: DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Keine nativen Abhängigkeiten

## Schnellstart

```bash
dsh plugin --profile <name> add dsh-ab-stat
```

Prüfen Sie, ob `perrylink-ab-stat` im Profil geladen ist, und starten Sie SRM- sowie Signifikanzprüfungen im Chat.

## Kernfunktionen

- **Vorgelagerte SRM-Prüfung**: Erkennt Abweichungen in der Traffic-Aufteilung vor der Ergebnisbewertung.
- **Stichproben- & MDE-Planung**: Berechnet benötigte Gruppengrößen und Laufzeit aus Baseline, MDE, Alpha und Power.
- **Exakte Tests & Mehrfachkorrektur**: z-Test, Welch-t-Test, Bonferroni/BH (FDR) und Peeking-Warnung.

## Befehle & Werkzeuge

| Werkzeug | Risiko / Zugriff | Zweck |
| --- | --- | --- |
| `ab_srm_check` | R0 (nur Lesen) | Chi-Quadrat-SRM-Prüfung auf Variantenzahlen ausführen |
| `ab_sample_size` | R0 (nur Lesen) | Minimale Stichprobengröße und Laufzeit berechnen |
| `ab_analyze_metrics` | R0 (nur Lesen) | Lift, p-Wert und Konfidenzintervalle per z- oder Welch-t-Test berechnen |
| `ab_multiple_testing` | R0 (nur Lesen) | Bonferroni- und BH-(FDR)-Korrektur auf p-Werte anwenden |
| `ab_peeking_guard` | R0 (nur Lesen) | Falsch-Positiv-Risiko durch vorzeitiges Nachsehen bewerten |

## Konfiguration

Keine zusätzlichen Konfigurationsschlüssel erforderlich; `cordis.patch.yml` bindet das Plugin automatisch ein (Cordis-ID: `perrylink-ab-stat`).

## Sicherheitsgrenzen & Einschränkungen

- Alle Werkzeuge sind zustandslose R0-Berechnungen ohne Netzwerk- oder Datenbankzugriff.
- Bei sehr kleinen Stichproben empfiehlt sich der exakte Fisher-Test.

## Entwicklung & Lizenz

```bash
pnpm install
pnpm run check
```

Lizenziert unter [Apache-2.0](LICENSE).
