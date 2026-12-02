# NDR CENTRAL 2.2.0 — publicação

## O que mudou
- Login dedicado: a tela permanece aberta até a autenticação; clicar fora não fecha nem deixa a página escura.
- Login somente com e-mail e senha; o fluxo de cadastro/desafio TOTP foi removido do painel.
- Versão 2.2.0 visível na tela de login e na área autenticada.
- Mantidos limite de sessão de 2 horas e logout por 15 minutos de inatividade.
- Visual compacto premium preto e dourado.

## Ordem obrigatória para publicar
1. No Supabase do NDR CENTRAL, abra SQL Editor.
2. Execute o arquivo `supabase/upgrade-v2.2-password-only.sql` completo.
3. Confirme que o SQL terminou com sucesso.
4. Só então publique o conteúdo deste ZIP no Netlify, substituindo os arquivos anteriores.
5. Abra `https://painel.ndrsom.com.br` em uma janela anônima ou faça Ctrl+F5 e teste o login.

A migração SQL atualiza as políticas da tabela `systems`: somente usuários autenticados cujo registro em `profiles` tenha `role = 'admin'` poderão ler ou alterar os sistemas. Ela deixa de exigir AAL2 para este painel. Não remove os fatores TOTP já cadastrados na conta Supabase; apenas deixa de solicitá-los neste aplicativo.

## Segurança
A remoção do segundo fator reduz a proteção do acesso ao painel. A conta continua protegida por senha, papel administrativo, sessão de no máximo 2 horas e logout após 15 minutos sem atividade. Use uma senha forte e exclusiva. A autenticação dos outros sites permanece independente.
