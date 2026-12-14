# ChartFlow AI

Laboratório local para estudar gráficos de velas e médias móveis simples. A primeira tela já mostra uma série simulada com 300 velas. Você pode explorar os dados sem cadastro, chaves, servidor de API ou conexão com corretoras.

## Abrir o painel

Use Node.js 22.14 ou superior da linha 22 e pnpm 11.29.1. Na raiz, execute os comandos abaixo.

```sh
pnpm install --frozen-lockfile
pnpm dev:frontend
```

Abra [o painel local](http://127.0.0.1:5173). A instalação precisa do registro de pacotes. A simulação acontece no navegador.

1. Selecione um ativo e a duração de cada vela, por exemplo Ethereum e 4h.
2. Alterne entre 90 e 300 velas. Arraste o gráfico ou consulte a tabela das cinco últimas velas.
3. Digite `8, 55` em **Períodos das médias** e clique em **Aplicar**. Clique em cada média para ocultá-la ou mostrá-la.
4. Adicione uma linha de referência e remova-a depois. As marcações são temporárias.

O selo identifica a origem dos preços. Na simulação os valores são fictícios e as datas são fixas. O percentual compara a primeira abertura e o último fechamento das 300 velas, mesmo com zoom. Não há carteira, ordens, sinais ou aconselhamento financeiro.

## API local opcional

Para exercitar a autenticação, abra outro terminal na raiz. Em Bash, escolha uma senha temporária de pelo menos 12 caracteres. A entrada fica oculta e a chave de assinatura é gerada localmente.

```sh
export AUTH_USERNAME=estudo
read -rs -p "Senha temporária: " AUTH_PASSWORD
export AUTH_PASSWORD
export AUTH_TOKEN_SECRET="$(node -p "require('node:crypto').randomBytes(32).toString('hex')")"
export MARKET_SOURCE=simulated INSIGHT_SOURCE=local
pnpm dev:backend
```

Em **Conectar à API**, use o usuário `estudo` e a senha temporária. O servidor NestJS escuta em `127.0.0.1:3333`. O Vite encaminha `/api` apenas para esse endereço. **Sair e simular** descarta a sessão no navegador. Encerre o terminal de configuração ao terminar.

Por padrão o servidor também simula preços e gera um resumo por regras. Para integrações opcionais, consulte [a especificação](SPEC.md) e [os limites de segurança](SECURITY.md). O painel não atualiza em tempo real.

## Validar

```sh
pnpm audit --audit-level=high
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm --dir frontend preview
```

O build gera `frontend/dist`. O preview serve o painel por HTTP. O teste de integração abre uma porta temporária em loopback. Consulte [como contribuir](CONTRIBUTING.md) e a [licença](LICENSE).

Gráficos com [TradingView Lightweight Charts™](https://www.tradingview.com/).
