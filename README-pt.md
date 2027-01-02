# dsh-ab-stat

[简体中文](README.md) | [English](README-en.md) | [繁體中文](README-zh-TW.md) | [日本語](README-ja.md) | [한국어](README-ko.md) | [हिन्दी](README-hi.md) | [Español](README-es.md) | **Português** | [Français](README-fr.md) | [Deutsch](README-de.md) | [Русский](README-ru.md)

**Motor estatístico determinístico de testes A/B em TypeScript puro para DeepSeek Harness: verificação qui-quadrado de SRM, tamanho de amostra/MDE, teste z de duas proporções, teste t de Welch, correção Bonferroni/BH FDR e guarda contra peeking.**

> Compatibilidade: DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · Zero dependências nativas

## Início rápido

```bash
dsh plugin --profile <name> add dsh-ab-stat
```

Confirme que `perrylink-ab-stat` está montado no perfil e execute checagens de SRM e testes de hipótese pelo chat.

## Recursos principais

- **Verificação prévia de SRM**: Detecta desvios na divisão de tráfego antes de avaliar ganhos.
- **Cálculo de amostra e MDE**: Estima o tamanho da amostra e duração a partir da linha de base, MDE, alfa e poder estatístico.
- **Testes exatos e correção múltipla**: Teste z de proporções, teste t de Welch, correção Bonferroni/BH (FDR) e alerta de peeking.

## Comandos e ferramentas

| Ferramenta | Risco / Acesso | Finalidade |
| --- | --- | --- |
| `ab_srm_check` | R0 (somente leitura) | Executar teste qui-quadrado de SRM nas contagens de variantes |
| `ab_sample_size` | R0 (somente leitura) | Calcular tamanho mínimo de amostra e dias estimados |
| `ab_analyze_metrics` | R0 (somente leitura) | Calcular lift, p-value e intervalos de confiança (z ou Welch t) |
| `ab_multiple_testing` | R0 (somente leitura) | Aplicar correção Bonferroni e BH (FDR) em múltiplos p-values |
| `ab_peeking_guard` | R0 (somente leitura) | Avaliar inflação de falsos positivos por verificação antecipada |

## Configuração

Nenhuma chave adicional é necessária; `cordis.patch.yml` monta o plugin automaticamente (Cordis ID: `perrylink-ab-stat`).

## Limites de segurança e restrições

- Todas as ferramentas são cálculos matemáticos R0 somente leitura, sem rede ou acesso a bancos de dados.
- Para amostras muito pequenas, prefira o teste exato de Fisher.

## Desenvolvimento e licença

```bash
pnpm install
pnpm run check
```

Licenciado sob [Apache-2.0](LICENSE).
