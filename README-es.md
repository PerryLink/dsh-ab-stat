# dsh-ab-stat

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | **Español** | [Português](README-pt.md) | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**Motor estadístico determinista de pruebas A/B en TypeScript puro para DeepSeek Harness: prueba chi-cuadrado SRM, tamaño de muestra/MDE, prueba z de dos proporciones, prueba t de Welch, corrección Bonferroni/BH FDR y guardia contra peeking.**

> Compatibilidad: DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Cero dependencias nativas

## Inicio rápido

```bash
dsh plugin --profile <name> add dsh-ab-stat
```

Verifica que `perrylink-ab-stat` esté montado en tu perfil y ejecuta pruebas SRM o de significancia desde el chat.

## Capacidades principales

- **Comprobación SRM previa**: Verifica si la distribución real de tráfico coincide con la esperada antes de analizar métricas.
- **Cálculo de muestra y MDE**: Estima el tamaño de muestra y duración según tasa base, MDE, alfa y potencia.
- **Pruebas exactas y corrección múltiple**: Prueba z de proporciones, prueba t de Welch, ajuste Bonferroni/BH (FDR) y alerta de peeking.

## Comandos y herramientas

| Herramienta | Riesgo / Acceso | Propósito |
| --- | --- | --- |
| `ab_srm_check` | R0 (solo lectura) | Ejecutar prueba chi-cuadrado SRM sobre el reparto de variantes |
| `ab_sample_size` | R0 (solo lectura) | Calcular tamaño mínimo de muestra y días estimados |
| `ab_analyze_metrics` | R0 (solo lectura) | Calcular mejora, p-value e intervalos de confianza (z o Welch t) |
| `ab_multiple_testing` | R0 (solo lectura) | Aplicar corrección Bonferroni y BH (FDR) a múltiples p-values |
| `ab_peeking_guard` | R0 (solo lectura) | Evaluar riesgo de falsos positivos por revisión anticipada |

## Configuración

No requiere claves adicionales; `cordis.patch.yml` monta el complemento automáticamente (Cordis ID: `perrylink-ab-stat`).

## Límites de seguridad y restricciones

- Todas las herramientas son cálculos matemáticos R0 de solo lectura, sin red ni acceso a bases de datos.
- Para muestras muy pequeñas, prefiera una prueba exacta de Fisher.

## Desarrollo y licencia

```bash
pnpm install
pnpm run check
```

Publicado bajo la licencia [Apache-2.0](LICENSE).
