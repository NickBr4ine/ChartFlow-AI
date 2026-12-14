# Como contribuir

Use Node.js 22.14 ou superior da linha 22 e pnpm 11.29.1. Consulte o [contrato do estudo](SPEC.md) antes de alterar formatos de dados ou o comportamento do gráfico. Para problemas de segurança, siga [o canal privado](SECURITY.md).

## Validação local

```sh
pnpm install --frozen-lockfile
pnpm audit --audit-level=high
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm --dir frontend preview
```

O comando de lint atual verifica tipos do frontend. O typecheck cobre os dois pacotes. Jest valida cálculos, origem dos dados, autenticação e rotas HTTP locais. Use provedores simulados nos testes. A auditoria consulta o registro de pacotes.

## Roteiro de interface

1. Abra o preview sem API e confirme o selo de simulação, sem pedidos a serviços externos.
2. Em desktop e celular, escolha Ethereum, selecione 4h e alterne entre 90 e 300 velas. Confira a tabela e a ausência de rolagem horizontal da página.
3. Aplique `8, 55` e oculte uma média. Uma entrada como `20, x` deve exibir erro sem trocar as curvas válidas.
4. Adicione e remova uma linha. Mude de ativo e confira que as marcações anteriores não permanecem.
5. Se alterar autenticação, siga o [exemplo local](README.md), confirme o selo da API simulada e saia da sessão.

Abra um PR focado, descreva o problema, como testar e os limites conhecidos. Inclua testes de regressão e, se a interface mudar, capturas sem dados pessoais. Mantenha o lockfile consistente e exclua builds, registros e credenciais.
