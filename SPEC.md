# Especificação do laboratório

## Objetivo e fronteiras

Uma pessoa pode comparar como uma média reage ao mudar a janela de cálculo. O cliente React renderiza o gráfico, oferece o gerador local e mantém as preferências em memória. O servidor NestJS opcional autentica um único usuário, seleciona provedores e calcula os indicadores. Não há banco, transações financeiras, execução de estratégias ou atualização contínua.

## Fluxo de estudo

- Séries de 300 velas em USDT. Ativos BTC, ETH, SOL, BNB e XRP. Intervalos de 1, 5 ou 15 minutos, 1 ou 4 horas e 1 dia.
- Na simulação, ativo e intervalo determinam uma sequência sintética que termina antes de 01/01/2026 00:00 UTC. Intervalos distintos são simulações independentes, sem agregação entre eles.
- Cada média usa os últimos N fechamentos, com duas casas decimais. A curva começa na vela N. O painel aceita de um a seis períodos entre 2 e 300, remove repetições e ordena o resultado.
- A janela visual de 90 ou 300 velas é independente do cálculo. O resumo usa a variação percentual da primeira abertura ao último fechamento das 300 velas. A última vela externa pode estar incompleta.
- Até seis linhas de referência por estudo. As fórmulas de liquidação são aproximações ilustrativas sem taxas ou regras de uma corretora. Mudar de ativo descarta as linhas. Recarregar descarta o estudo.
- A interface identifica a origem dos dados e do texto. Falha da API interrompe a visualização daquele estudo e permite nova tentativa.

## Contrato HTTP

Use o prefixo `/api`. As respostas são JSON.

| Rota | Entrada | Sucesso |
| --- | --- | --- |
| GET /health | Nenhuma | 200 com `{"status":"ok"}` |
| GET /assets, GET /timeframes | Nenhuma | 200 com lista de símbolos ou intervalos |
| POST /auth/login | JSON com `username` e `password` | 201 com `username`, `token` e `expiresAt` em milissegundos |
| GET /market-analysis | Cabeçalho Bearer e parâmetros abaixo | 200 com análise |

Exemplo de consulta autenticada no proxy local:

```http
GET /api/market-analysis?symbol=ETHUSDT&timeframe=4h&limit=300&maPeriods=8,55
Authorization: Bearer <token-da-sessao>
```

`symbol` e `timeframe` são obrigatórios. `limit` admite 230 a 1.000 velas, com padrão 300. `maPeriods` aceita de um a seis inteiros de 2 a 500, sem exceder o limite de velas. Padrão de 20, 93 e 230. Campos desconhecidos ou listas malformadas são rejeitados.

A resposta inclui `source` (simulated ou binance), símbolo, intervalo, `candles` com timestamp UTC em milissegundos, abertura, máxima, mínima, fechamento e volume. `movingAverages.lines` contém cada período e sua série, com zero antes do primeiro cálculo válido. O resumo e as séries fixas de 20, 93 e 230 são preservados independentemente da seleção. `aiInsight.provider` distingue texto local de OpenAI. Classificações internas são heurísticas didáticas.

Respostas de erro usam `error.code` e `error.message`. Entrada inválida retorna 400, sessão ausente ou inválida retorna 401 e indisponibilidade da fonte de preços retorna 502.

## Integrações opcionais

Configure apenas no processo do backend e reinicie-o. O modo local do navegador independe dessas escolhas.

- `MARKET_SOURCE=binance` consulta as velas públicas da Binance por símbolo, intervalo e quantidade. O servidor valida a sequência e rejeita dados inconsistentes. Em falha, não substitui preços reais por simulação.
- `INSIGHT_SOURCE=openai` junto de `OPENAI_API_KEY` envia o resumo técnico para geração de texto, o que pode gerar custos. `OPENAI_MODEL` permite selecionar o modelo. Sem chave ou em falha, o resumo é produzido localmente e identificado como tal.
- Ambos os provedores têm tempo limite de oito segundos por pedido. Os testes automatizados independem dos serviços externos.

## Aceite

Uma instalação limpa deve abrir o estudo sem login, permitir comparar médias e mostrar a fonte. Entradas inválidas devem preservar a última seleção válida. O fluxo autenticado deve negar acesso sem sessão e impedir substituição silenciosa de preços. O painel deve funcionar em navegador de desktop e em largura de 320 px. Veja [o roteiro de validação](CONTRIBUTING.md).
