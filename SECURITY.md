# Segurança do ChartFlow AI

## Escopo

Este repositório oferece uma demonstração local para estudo. Mantenha o painel e a API em loopback. O modo inicial calcula preços simulados no navegador, sem enviar informações à API. Quem executa o backend controla o uso de provedores externos descritos na [especificação](SPEC.md).

## Controles e limites

- Sem configuração válida, o servidor não emite sessões. Defina um usuário de 1 a 128 caracteres, senha exclusiva de 12 a 512 caracteres e segredo de assinatura aleatório independente de pelo menos 32 caracteres. Nunca coloque esses valores em arquivos versionados ou em variáveis expostas pelo Vite.
- Sessões assinadas expiram em uma hora. O painel mantém o token na memória. Sair descarta a cópia local. Para invalidar todos os tokens antes do prazo, troque o segredo no backend e reinicie o processo.
- Origem permitida para CORS da API apenas no painel local da porta 5173. Corpo JSON limitado a 8 KiB. Erros públicos omitem mensagens internas, entradas malformadas e detalhes do provedor.
- A API tem um único usuário, sem revogação individual ou limitação de tentativas. Não a exponha na internet. Não compartilhe o computador com pessoas não confiáveis durante uma sessão.
- O texto de provedores externos pode conter erros. Não envie dados pessoais ou segredos em relatórios de teste. O painel não solicita credenciais de corretoras ou carteiras.

## Dependências

Instale com `pnpm install --frozen-lockfile`. Ao atualizar o lockfile, rode `pnpm audit` para revisar todos os avisos e `pnpm audit --prod` para verificar separadamente os pacotes de execução. A CI bloqueia avisos altos e críticos com `pnpm audit --audit-level=high`.

O Jest 30.5.2 e o `test-exclude` 7.0.2 ainda pedem versões antigas de `glob` ou `minimatch`. O [workspace](pnpm-workspace.yaml) aplica versões corrigidas apenas a esses consumidores. Ao atualizar o Jest ou o Istanbul, confira a árvore com `pnpm -r why glob` e `pnpm -r why minimatch`. Remova as substituições quando os pacotes resolverem versões seguras por conta própria.

Além da [validação local](CONTRIBUTING.md), confirme a descoberta de testes e a cobertura nos dois pacotes. Verifique se os relatórios incluem os módulos de produção esperados e respeitam as exclusões de cada `jest.config.cjs`.

```sh
pnpm -r run test --listTests
pnpm -r run test --coverage --coverageReporters=text
```

## Comunicação privada

Envie relatos para [brainenicolas@gmail.com](mailto:brainenicolas@gmail.com) com a revisão, o comportamento observado e como reproduzir com dados fictícios. Omita tokens, senhas, chaves e caminhos pessoais. Evite publicar detalhes em issues ou PRs antes da correção.
