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

Use `pnpm install --frozen-lockfile` e `pnpm audit --audit-level=high`. Revise o relatório completo ao atualizar o lockfile. O limiar da CI não garante ausência de problemas. Há dependências transitivas de desenvolvimento com avisos sobre o servidor próprio do esbuild no Windows e a exclusão de caminhos no glob usado pelo Jest. Não execute o servidor independente do esbuild nem use padrões de exclusão para proteger arquivos sensíveis.

## Comunicação privada

Envie relatos para [brainenicolas@gmail.com](mailto:brainenicolas@gmail.com) com a revisão, o comportamento observado e como reproduzir com dados fictícios. Omita tokens, senhas, chaves e caminhos pessoais. Evite publicar detalhes em issues ou PRs antes da correção.
