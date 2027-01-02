# dsh-ab-stat

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | [Português](README-pt.md) | **Français** | [Deutsch](README-de.md) | [Русский](README-ru.md)

**Moteur statistique déterministe de tests A/B en TypeScript pur pour DeepSeek Harness : test du chi-deux SRM, taille d'échantillon/MDE, test z à deux proportions, test t de Welch, correction Bonferroni/BH FDR et garde-fou contre le peeking.**

> Compatibilité : DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zéro dépendance native

## Démarrage rapide

```bash
dsh plugin --profile <name> add dsh-ab-stat
```

Vérifiez que `perrylink-ab-stat` est actif dans votre profil puis lancez vos analyses SRM et tests d'hypothèse depuis le chat.

## Capacités clés

- **Contrôle SRM préalable** : Vérifie la répartition réelle du trafic avant toute lecture de conversion.
- **Dimensionnement et MDE** : Calcule la taille d'échantillon et la durée estimée selon taux de base, MDE, alpha et puissance.
- **Tests exacts et corrections multiples** : Test z, test t de Welch, corrections Bonferroni/BH (FDR) et alerte de peeking.

## Commandes et outils

| Outil | Risque / Accès | Rôle |
| --- | --- | --- |
| `ab_srm_check` | R0 (lecture seule) | Exécuter le test du chi-deux SRM sur les effectifs |
| `ab_sample_size` | R0 (lecture seule) | Calculer la taille minimale d'échantillon et la durée estimée |
| `ab_analyze_metrics` | R0 (lecture seule) | Calculer gain, p-value et intervalles de confiance (z ou Welch t) |
| `ab_multiple_testing` | R0 (lecture seule) | Appliquer les corrections Bonferroni et BH (FDR) |
| `ab_peeking_guard` | R0 (lecture seule) | Évaluer l'inflation des faux positifs liée aux consultations anticipées |

## Configuration

Aucune clé supplémentaire n'est requise ; `cordis.patch.yml` monte le plugin automatiquement (Cordis ID : `perrylink-ab-stat`).

## Limites de sécurité et restrictions

- Tous les outils sont des calculs mathématiques R0 en lecture seule, sans réseau ni base de données.
- Pour les très petits échantillons, privilégiez un test exact de Fisher.

## Développement et licence

```bash
pnpm install
pnpm run check
```

Publié sous licence [Apache-2.0](LICENSE).
